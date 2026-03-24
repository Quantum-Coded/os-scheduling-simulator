/**
 * MLFQ (Multi-Level Feedback Queue) Scheduling Algorithm
 * Preemptive: Processes move between queues based on behavior (feedback)
 * Prevents starvation through priority aging
 */

import { SchedulingAlgorithm, InternalProcess } from '../base';
import { IProcess, ScheduleEvent } from '@models/types';

interface FeedbackProcess extends InternalProcess {
  queueLevel: number;
  usedQuantumTime: number;
}

export class MLFQ extends SchedulingAlgorithm {
  private queues: Map<number, FeedbackProcess[]> = new Map();
  private timeQuantums: number[] = [1, 2, 4, 8, 16]; // Time quantum per queue level
  private boostInterval: number = 10; // Boost priority after this interval
  private lastBoost: number = 0;

  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'MLFQ';
    this.boostInterval = (options as any).boostInterval || 10;

    // Initialize 5 queue levels
    for (let i = 0; i < 5; i++) {
      this.queues.set(i, []);
    }
  }

  /**
   * Simulate MLFQ algorithm
   * Processes start at Q0, move to lower priority if they use full quantum
   * Processes move back up if they block on I/O or wait long
   */
  simulate(): ScheduleEvent[] {
    const validation = this.validateInputs();
    if (!validation.valid) {
      throw new Error(`MLFQ validation failed: ${validation.errors.join(', ')}`);
    }

    const processes = this.initializeProcesses();
    const eventLog: ScheduleEvent[] = [];
    const completed = new Set<string>();

    const remaining = new Map<string, number>();
    const feedbackProcesses: FeedbackProcess[] = processes.map((p) => {
      remaining.set(p.pid, p.currentBurstRemaining);
      return {
        ...p,
        queueLevel: 0,
        usedQuantumTime: 0
      };
    });

    let unarrived = [...feedbackProcesses].sort((a, b) => a.arrivalTime - b.arrivalTime);
    let ioQueue: { process: FeedbackProcess, ioEndTime: number }[] = [];

    for (let i = 0; i < 5; i++) {
      this.queues.set(i, []);
    }

    let currentTime = 0;
    this.lastBoost = 0;
    let started = false;

    const enqueueProcess = (p: FeedbackProcess) => {
      const q = this.queues.get(p.queueLevel) || [];
      q.push(p);
      this.queues.set(p.queueLevel, q);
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
                    p.queueLevel = 0; // Return to Q0 after IO
                    p.usedQuantumTime = 0;
                    enqueueProcess(p);
                }
             } else {
                completed.add(p.pid);
             }
         } else {
             enqueueProcess(p);
         }
      }

      // Periodic priority boost (prevent starvation)
      if (started && currentTime - this.lastBoost >= this.boostInterval) {
        for (let q = 1; q < 5; q++) {
          const queue = this.queues.get(q) || [];
          for (const p of queue) {
            p.queueLevel = 0;
            p.usedQuantumTime = 0;
          }
          const q0 = this.queues.get(0) || [];
          q0.push(...queue);
          this.queues.set(0, q0);
          this.queues.set(q, []); // Clear queue
        }
        
        let laps = Math.floor((currentTime - this.lastBoost) / this.boostInterval);
        if (laps < 1) laps = 1;
        this.lastBoost += laps * this.boostInterval;
      }

      // Add newly arrived processes to Q0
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
        p.queueLevel = 0;
        p.usedQuantumTime = 0;
        enqueueProcess(p);
      }

      // Find highest priority queue with process
      let selectedQLevel = -1;
      let selectedQueue: FeedbackProcess[] = [];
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

        // Don't idle past a boost interval
        if (started) {
          const nextBoost = this.lastBoost + this.boostInterval;
          if (nextBoost < nextTime && nextBoost > currentTime) {
            nextTime = nextBoost;
          }
        }
        
        if (nextTime === Infinity) break;

        this.addEvent(eventLog, currentTime, nextTime, 'IDLE', 'idle');
        currentTime = nextTime;
        if (!started) {
            this.lastBoost = currentTime;
            started = true;
        }
        continue;
      }

      if (!started) {
          started = true;
          this.lastBoost = currentTime;
      }

      const selectedProcess = selectedQueue.shift() as FeedbackProcess;
      const timeQuantum = this.timeQuantums[selectedQLevel];
      const rem = remaining.get(selectedProcess.pid) || 0;
      
      // Calculate how long this process can run
      let runDuration = Math.min(rem, timeQuantum);
      
      // Stop running if a boost interval is hit during execution
      const nextBoost = this.lastBoost + this.boostInterval;
      let preemptedByBoost = false;
      if (currentTime + runDuration > nextBoost && currentTime < nextBoost) {
         runDuration = nextBoost - currentTime;
         preemptedByBoost = true;
      }

      const endTime = currentTime + runDuration;

      this.addEvent(eventLog, currentTime, endTime, selectedProcess.pid, 'run');

      const newRemaining = rem - runDuration;
      selectedProcess.usedQuantumTime += runDuration;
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
                selectedProcess.queueLevel = 0; // Return to Q0 after "waiting" if needed, but since it just did CPu then IO, sure block IO returns to Q0. Actually here this is immediately CPU again without IO.
                selectedProcess.usedQuantumTime = 0;
                enqueueProcess(selectedProcess);
            }
        } else {
            completed.add(selectedProcess.pid);
        }
      } else {
        remaining.set(selectedProcess.pid, newRemaining);
        
        // If it completed its full time quantum, demote it (unless pre-empted purely by boost)
        if (!preemptedByBoost && selectedProcess.usedQuantumTime >= timeQuantum && selectedQLevel < 4) {
          selectedProcess.queueLevel = selectedQLevel + 1;
          selectedProcess.usedQuantumTime = 0; // reset for next queue
        }
        
        enqueueProcess(selectedProcess);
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
