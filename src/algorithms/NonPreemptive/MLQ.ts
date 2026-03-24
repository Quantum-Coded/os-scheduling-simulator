/**
 * MLQ (Multi-Level Queue) Scheduling Algorithm
 * Non-preemptive: Fixed priority queues with RR within each queue
 * Processes are assigned to queues based on priority level
 */

import { SchedulingAlgorithm, InternalProcess } from '../base';
import { IProcess, ScheduleEvent } from '@models/types';

interface QueuedProcess extends InternalProcess {
  queueLevel: number;
}

export class MLQ extends SchedulingAlgorithm {
  private queues: Map<number, QueuedProcess[]> = new Map();
  private timeQuantum: number = 2;
  private agingThreshold: number = 8; // Boost priority after waiting this long

  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'MLQ';
    this.timeQuantum = (options as any).timeQuantum || 2;
    this.agingThreshold = (options as any).agingThreshold || 8;

    // Initialize 5 queue levels (0 = highest priority)
    for (let i = 0; i < 5; i++) {
      this.queues.set(i, []);
    }
  }

  /**
   * Assign process to queue based on priority
   * Priority 0-1: Queue 0 (system)
   * Priority 2-3: Queue 1 (interactive)
   * Priority 4-5: Queue 2 (editing)
   * Priority 6-7: Queue 3 (batch)
   * Priority 8+: Queue 4 (background)
   */
  private assignQueue(process: QueuedProcess): number {
    const priority = process.priority || 0;
    if (priority <= 1) return 0;
    if (priority <= 3) return 1;
    if (priority <= 5) return 2;
    if (priority <= 7) return 3;
    return 4;
  }

  /**
   * Simulate MLQ algorithm
   */
  simulate(): ScheduleEvent[] {
    const validation = this.validateInputs();
    if (!validation.valid) {
      throw new Error(`MLQ validation failed: ${validation.errors.join(', ')}`);
    }

    const processes = this.initializeProcesses();
    const eventLog: ScheduleEvent[] = [];
    const completed = new Set<string>();
    
    // Assign processes to queues and track remaining time
    const remaining = new Map<string, number>();
    const queuedProcesses: QueuedProcess[] = processes.map((p) => {
      remaining.set(p.pid, p.currentBurstRemaining);
      return {
        ...p,
        queueLevel: this.assignQueue(p as unknown as QueuedProcess)
      };
    });

    let unarrived = [...queuedProcesses].sort((a, b) => a.arrivalTime - b.arrivalTime);
    let ioQueue: { process: QueuedProcess, ioEndTime: number }[] = [];

    for (let i = 0; i < 5; i++) {
        this.queues.set(i, []);
    }

    let currentTime = 0;
    const waitTimeTracker = new Map<string, number>();

    const enqueueProcess = (p: QueuedProcess) => {
      const queue = this.queues.get(p.queueLevel) || [];
      queue.push(p);
      this.queues.set(p.queueLevel, queue);
      waitTimeTracker.set(p.pid, 0); // Start tracking wait time
    };

    while (completed.size < processes.length) {
      // 0. Process finished I/O
      const finishedIO = ioQueue.filter(item => item.ioEndTime <= currentTime);
      finishedIO.sort((a, b) => {
        if (a.ioEndTime !== b.ioEndTime) return a.ioEndTime - b.ioEndTime;
        return a.process.arrivalTime - b.process.arrivalTime;
      });
      ioQueue = ioQueue.filter(item => item.ioEndTime > currentTime);

      for (const item of finishedIO) {
         const p = item.process;
         if (p.currentBurstIndex !== undefined) {
             p.currentBurstIndex++;
             if (p.bursts && p.currentBurstIndex < p.bursts.length) {
                const nextBurst = p.bursts[p.currentBurstIndex];
                if (nextBurst.type === 'io') {
                    ioQueue.push({ process: p, ioEndTime: currentTime + nextBurst.duration });
                    this.addEvent(eventLog, currentTime, currentTime + nextBurst.duration, p.pid, 'io');
                } else {
                    remaining.set(p.pid, nextBurst.duration);
                    enqueueProcess(p);
                }
             } else {
                completed.add(p.pid);
             }
         } else {
             enqueueProcess(p);
         }
      }

      // 1. Admit new arrivals
      const arrivedNow = unarrived.filter((p) => p.arrivalTime <= currentTime);
      unarrived = unarrived.filter((p) => p.arrivalTime > currentTime);

      for (const p of arrivedNow) {
        if (p.bursts && p.currentBurstIndex !== undefined && p.currentBurstIndex < p.bursts.length) {
           const cb = p.bursts[p.currentBurstIndex];
           if (cb.type === 'io') {
               ioQueue.push({ process: p, ioEndTime: currentTime + cb.duration });
               this.addEvent(eventLog, currentTime, currentTime + cb.duration, p.pid, 'io');
               continue;
           }
        }
        enqueueProcess(p);
      }

      // 2. Apply Aging
      for (let qLevel = 1; qLevel < 5; qLevel++) {
        const queue = this.queues.get(qLevel) || [];
        for (let i = 0; i < queue.length; i++) {
          const p = queue[i];
          const currentWait = waitTimeTracker.get(p.pid) || 0;
          if (currentWait >= this.agingThreshold) {
            // Boost priority
            queue.splice(i, 1);
            i--;
            p.queueLevel = Math.max(0, p.queueLevel - 1);
            const newQueue = this.queues.get(p.queueLevel) || [];
            newQueue.push(p);
            this.queues.set(p.queueLevel, newQueue);
            waitTimeTracker.set(p.pid, 0); // Reset wait time
          }
        }
      }

      // 3. Find highest priority queue with processes
      let selectedQLevel = -1;
      let selectedQueue: QueuedProcess[] = [];
      for (let qLevel = 0; qLevel < 5; qLevel++) {
        const queue = this.queues.get(qLevel) || [];
        if (queue.length > 0) {
          selectedQLevel = qLevel;
          selectedQueue = queue;
          break;
        }
      }

      if (selectedQLevel === -1) {
        // CPU Idle
        if (unarrived.length === 0 && ioQueue.length === 0) break;
        
        let nextTime = Infinity;
        if (unarrived.length > 0) nextTime = unarrived[0].arrivalTime;
        for (const item of ioQueue) if (item.ioEndTime < nextTime) nextTime = item.ioEndTime;

        if (nextTime === Infinity) break;
        this.addEvent(eventLog, currentTime, nextTime, 'IDLE', 'idle');
        currentTime = nextTime;
        continue;
      }

      // 4. Dequeue and run selected process
      const selectedProcess = selectedQueue.shift() as QueuedProcess;
      const rem = remaining.get(selectedProcess.pid) || 0;
      const runDuration = Math.min(rem, this.timeQuantum);
      const endTime = currentTime + runDuration;

      this.addEvent(eventLog, currentTime, endTime, selectedProcess.pid, 'run');

      // Update wait times for all OTHER processes in queues
      for (let qLevel = 0; qLevel < 5; qLevel++) {
        const queue = this.queues.get(qLevel) || [];
        for (const p of queue) {
           waitTimeTracker.set(p.pid, (waitTimeTracker.get(p.pid) || 0) + runDuration);
        }
      }

      const newRemaining = rem - runDuration;
      currentTime = endTime;
      
      if (newRemaining <= 0) {
        if (selectedProcess.bursts && selectedProcess.currentBurstIndex !== undefined && selectedProcess.currentBurstIndex < selectedProcess.bursts.length - 1) {
            selectedProcess.currentBurstIndex++;
            const nextBurst = selectedProcess.bursts[selectedProcess.currentBurstIndex];
            if (nextBurst.type === 'io') {
                ioQueue.push({ process: selectedProcess, ioEndTime: currentTime + nextBurst.duration });
                this.addEvent(eventLog, currentTime, currentTime + nextBurst.duration, selectedProcess.pid, 'io');
            } else {
                remaining.set(selectedProcess.pid, nextBurst.duration);
                // The new burst will be enqueued on the next loop tick because it arrived at `currentTime`
                // But for MLQ, we can enqueue it right now.
                enqueueProcess(selectedProcess);
            }
        } else {
            completed.add(selectedProcess.pid);
        }
      } else {
        remaining.set(selectedProcess.pid, newRemaining);
        waitTimeTracker.set(selectedProcess.pid, 0);
        const returnQueue = this.queues.get(selectedProcess.queueLevel) || [];
        returnQueue.push(selectedProcess);
      }
    }

    // Clean up empty events
    return eventLog.filter(e => e.endTime > e.startTime);
  }

  /**
   * Add event to log
   */
  protected addEvent(
    log: ScheduleEvent[],
    startTime: number,
    endTime: number,
    pid: string,
    eventType: ScheduleEvent['eventType']
  ): void {
    log.push({ startTime, endTime, pid, eventType });
  }
}
