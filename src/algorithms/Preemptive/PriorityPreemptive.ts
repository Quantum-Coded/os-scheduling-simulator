import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess } from '@models/types';

export class PriorityPreemptive extends AdvancedSchedulingAlgorithm {
  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'Priority (Preemptive)';
  }

  pickNextProcess(readyQueue: InternalProcess[], _currentTime: number): InternalProcess | null {
    if (readyQueue.length === 0) return null;
    
    // Select process with highest priority (lowest number)
    // Tie-break by arrival time (FIFO)
    let selected = readyQueue[0];
    for (let i = 1; i < readyQueue.length; i++) {
      const p = readyQueue[i];
      if (p.priority < selected.priority) {
        selected = p;
      } else if (p.priority === selected.priority && p.arrivalTime < selected.arrivalTime) {
        selected = p;
      }
    }
    return selected;
  }

  shouldPreempt(
    currentProcess: InternalProcess, 
    readyQueue: InternalProcess[], 
    _timeRunning: number, 
    _currentTime: number
  ): boolean {
    // Preempt if there's a process in the ready queue with a STRICTLY higher priority (lower number)
    return readyQueue.some(p => p.priority < currentProcess.priority);
  }
}
