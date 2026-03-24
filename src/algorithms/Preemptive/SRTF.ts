import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess } from '@models/types';

export class SRTF extends AdvancedSchedulingAlgorithm {
  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'SRTF';
  }

  pickNextProcess(readyQueue: InternalProcess[], _currentTime: number): InternalProcess | null {
    if (readyQueue.length === 0) return null;
    
    // Pick the process with the shortest remaining burst
    let selected = readyQueue[0];
    for (let i = 1; i < readyQueue.length; i++) {
        const p = readyQueue[i];
        if (p.currentBurstRemaining < selected.currentBurstRemaining) {
            selected = p;
        } else if (p.currentBurstRemaining === selected.currentBurstRemaining && p.arrivalTime < selected.arrivalTime) {
            selected = p;
        }
    }
    return selected;
  }

  shouldPreempt(currentProcess: InternalProcess, readyQueue: InternalProcess[], timeRunning: number, _currentTime: number): boolean {
    // SRTF preempts if there's someone in the queue with a shorter remaining burst than the current process
    // Note: the engine deducts timeRunning from remainingBurst when testing preemption, 
    // but the engine calls this BEFORE deducting timeRunning for the current cycle.
    // Actually, `timeRunning` is how long it has run so far in this burst piece.
    const currentRemaining = currentProcess.currentBurstRemaining - timeRunning;
    
    return readyQueue.some(p => p.currentBurstRemaining < currentRemaining);
  }
}
