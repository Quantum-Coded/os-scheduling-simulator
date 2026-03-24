import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess } from '@models/types';

export class LRJF extends AdvancedSchedulingAlgorithm {
  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'LRTF';
  }

  pickNextProcess(readyQueue: InternalProcess[], _currentTime: number): InternalProcess | null {
    if (readyQueue.length === 0) return null;
    
    // Pick the process with the LONGEST remaining burst
    // Tie-break by arrival time (FIFO)
    let selected = readyQueue[0];
    for (let i = 1; i < readyQueue.length; i++) {
        const p = readyQueue[i];
        if (p.currentBurstRemaining > selected.currentBurstRemaining) {
            selected = p;
        } else if (p.currentBurstRemaining === selected.currentBurstRemaining && p.arrivalTime < selected.arrivalTime) {
            selected = p;
        }
    }
    return selected;
  }

  shouldPreempt(
    currentProcess: InternalProcess, 
    readyQueue: InternalProcess[], 
    timeRunning: number, 
    _currentTime: number
  ): boolean {
    // LRJF preempts if someone else has a strictly longer remaining burst
    const currentRemaining = currentProcess.currentBurstRemaining - timeRunning;
    return readyQueue.some(p => p.currentBurstRemaining > currentRemaining);
  }
}
