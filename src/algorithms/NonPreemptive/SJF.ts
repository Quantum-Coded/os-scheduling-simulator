import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess } from '@models/types';

export class SJF extends AdvancedSchedulingAlgorithm {
  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'SJF';
  }

  pickNextProcess(readyQueue: InternalProcess[], _currentTime: number): InternalProcess | null {
    if (readyQueue.length === 0) return null;
    
    // SJF picks the one with the shortest total burst time
    // Tie-breaking by arrival time
    let selected = readyQueue[0];
    for (let i = 1; i < readyQueue.length; i++) {
      const p = readyQueue[i];
      if (p.burstTime < selected.burstTime) {
        selected = p;
      } else if (p.burstTime === selected.burstTime && p.arrivalTime < selected.arrivalTime) {
        selected = p;
      }
    }
    return selected;
  }

  shouldPreempt(): boolean {
    return false; // Non-preemptive
  }
}
