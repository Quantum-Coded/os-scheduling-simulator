import { SchedulingAlgorithm, InternalProcess } from './base';
import { IProcess, ScheduleEvent, AlgorithmOptions } from '@models/types';

export abstract class AdvancedSchedulingAlgorithm extends SchedulingAlgorithm {
  
  constructor(processes: IProcess[], options: AlgorithmOptions = {}) {
    super(processes, options);
  }

  // Abstract methods for algorithms to implement
  abstract pickNextProcess(readyQueue: InternalProcess[], currentTime: number): InternalProcess | null;
  abstract shouldPreempt(currentProcess: InternalProcess, readyQueue: InternalProcess[], timeRunning: number, currentTime: number): boolean;

  simulate(): ScheduleEvent[] {
    const validation = this.validateInputs();
    if (!validation.valid) {
      throw new Error(`${this.algorithmName} validation failed: ${validation.errors.join(', ')}`);
    }

    const processes = this.initializeProcesses();
    const eventLog: ScheduleEvent[] = [];
    const completedProcesses: InternalProcess[] = [];
    
    let currentTime = 0;
    let previousPid: string | null = null;
    
    // Status tracking
    let unarrived = [...processes];
    const readyQueue: InternalProcess[] = [];
    // ioQueue tracks the process and the absolute time its IO finishes
    let ioQueue: { process: InternalProcess, ioEndTime: number }[] = [];
    
    let runningProcess: InternalProcess | null = null;
    let currentProcessRunTime = 0;

    const pushToCorrectQueue = (p: InternalProcess, time: number) => {
      const bursts = p.bursts;
      if (bursts && p.currentBurstIndex !== undefined && p.currentBurstIndex < bursts.length) {
        const currentBurst = bursts[p.currentBurstIndex];
        if (currentBurst.type === 'io') {
          ioQueue.push({ process: p, ioEndTime: time + currentBurst.duration });
          this.addEvent(eventLog, time, time + currentBurst.duration, p.pid, 'io');
        } else {
          p.currentBurstRemaining = currentBurst.duration;
          readyQueue.push(p);
        }
      } else {
        readyQueue.push(p);
      }
    };

    while (unarrived.length > 0 || readyQueue.length > 0 || ioQueue.length > 0 || runningProcess !== null) {
      // 1. Process new arrivals at currentTime
      const newlyArrived = unarrived.filter(p => this.getEffectiveArrivalTime(p, completedProcesses) <= currentTime);
      newlyArrived.sort((a, b) => a.arrivalTime - b.arrivalTime);
      unarrived = unarrived.filter(p => !newlyArrived.includes(p));

      // 2. Process IO completions at currentTime
      const finishedIO = ioQueue.filter(item => item.ioEndTime <= currentTime);
      finishedIO.sort((a, b) => {
        if (a.ioEndTime !== b.ioEndTime) return a.ioEndTime - b.ioEndTime;
        return a.process.arrivalTime - b.process.arrivalTime;
      });
      ioQueue = ioQueue.filter(item => item.ioEndTime > currentTime);

      // Add to ready queue (new arrivals and finished IO)
      // Standardize order: newly arrived then finished IO or vice-versa? Typically newly arrived first.
      for (const process of newlyArrived) {
        pushToCorrectQueue(process, currentTime);
      }
      
      for (const item of finishedIO) {
        if (item.process.currentBurstIndex !== undefined) {
          item.process.currentBurstIndex++;
          pushToCorrectQueue(item.process, currentTime);
        } else {
          readyQueue.push(item.process);
        }
      }

      // 3. Execution Logic
      if (runningProcess === null) {
        if (readyQueue.length > 0) {
          runningProcess = this.pickNextProcess(readyQueue, currentTime);
          if (runningProcess) {
            readyQueue.splice(readyQueue.findIndex(p => p.pid === runningProcess!.pid), 1);
            currentProcessRunTime = 0;
            
            // Apply context switch if switching processes
            if (previousPid !== null && previousPid !== runningProcess.pid && this.options.contextSwitchTime && this.options.contextSwitchTime > 0) {
              const csTime = this.options.contextSwitchTime;
              this.addEvent(eventLog, currentTime, currentTime + csTime, runningProcess.pid, 'context_switch');
              currentTime += csTime;
              // Push the running process back and re-evaluate after CS
              readyQueue.push(runningProcess);
              runningProcess = null;
              continue;
            }
            previousPid = runningProcess.pid;
          }
        }
      } else {
        // Preemption check at current time
        // Only run shouldPreempt if the process has executed at least somewhat, or specifically per tick
        if (this.shouldPreempt(runningProcess, readyQueue, currentProcessRunTime, currentTime)) {
           readyQueue.push(runningProcess);
           
           if (currentProcessRunTime > 0) {
              this.addEvent(eventLog, currentTime - currentProcessRunTime, currentTime, runningProcess.pid, 'run');
           }
           runningProcess.currentBurstRemaining -= currentProcessRunTime;
           runningProcess = null;
           continue; 
        }
      }

      // 4. Advance Time by 1 Tick
      if (runningProcess !== null) {
        currentProcessRunTime++;
        currentTime++;
        
        const burstDone = currentProcessRunTime >= runningProcess.currentBurstRemaining;

        if (burstDone) {
          this.addEvent(eventLog, currentTime - currentProcessRunTime, currentTime, runningProcess.pid, 'run');
          
          runningProcess.currentBurstRemaining = 0;
          
          if (runningProcess.bursts && runningProcess.currentBurstIndex !== undefined && runningProcess.currentBurstIndex < runningProcess.bursts.length - 1) {
             runningProcess.currentBurstIndex++;
             pushToCorrectQueue(runningProcess, currentTime);
          } else {
             runningProcess.completionTime = currentTime;
             completedProcesses.push(runningProcess);
          }
          runningProcess = null;
        }
      } else {
        // CPU is idle. Fast-forward to next notable event (arrival or IO completion)
        let nextTime = Infinity;
        for (const item of ioQueue) if (item.ioEndTime < nextTime) nextTime = item.ioEndTime;
        for (const p of unarrived) {
          const eff = this.getEffectiveArrivalTime(p, completedProcesses);
          if (eff > currentTime && eff < nextTime) nextTime = eff;
        }
        
        if (nextTime !== Infinity) {
          this.addEvent(eventLog, currentTime, nextTime, 'IDLE', 'idle');
          currentTime = nextTime;
        } else {
          // Break to prevent infinite loop (deadlock from cyclic dependencies)
          break;
        }
      }
    }

    // Merge contiguous matching events (e.g. idle idle)
    const mergedLog: ScheduleEvent[] = [];
    for (const e of eventLog) {
      const last = mergedLog[mergedLog.length - 1];
      if (last && last.pid === e.pid && last.eventType === e.eventType && last.endTime === e.startTime) {
        last.endTime = e.endTime;
      } else if (e.endTime > e.startTime) { // Don't push 0-duration events
        mergedLog.push(e);
      }
    }

    return mergedLog;
  }
}
