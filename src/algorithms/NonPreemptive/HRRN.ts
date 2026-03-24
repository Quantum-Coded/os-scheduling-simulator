import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess } from '@models/types';

export class HRRN extends AdvancedSchedulingAlgorithm {
  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'HRRN';
  }

  pickNextProcess(readyQueue: InternalProcess[], currentTime: number): InternalProcess | null {
    if (readyQueue.length === 0) return null;
    
    // Calculate Response Ratio = (Waiting Time + Burst Time) / Burst Time
    let selected = readyQueue[0];
    let maxRatio = -1;

    for (const p of readyQueue) {
      // For a unified engine, waiting time = currentTime - effective arrival time
      const waitingTime = currentTime - p.arrivalTime;
      
      // Use current sequence burst duration for priority calculation 
      const ratio = (waitingTime + p.currentBurstRemaining) / p.currentBurstRemaining;

      if (ratio > maxRatio) {
        maxRatio = ratio;
        selected = p;
      } else if (ratio === maxRatio && p.arrivalTime < selected.arrivalTime) {
        selected = p;
      }
    }
    return selected;
  }

  shouldPreempt(): boolean {
    return false; // HRRN is non-preemptive
  }
}
