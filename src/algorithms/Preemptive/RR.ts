import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess, AlgorithmOptions } from '@models/types';

export class RoundRobin extends AdvancedSchedulingAlgorithm {
  private timeQuantum: number;

  constructor(processes: IProcess[], options: AlgorithmOptions = {}) {
    super(processes, options);
    this.algorithmName = 'RR';
    this.timeQuantum = options.timeQuantum || 2;
  }

  pickNextProcess(readyQueue: InternalProcess[], _currentTime: number): InternalProcess | null {
    // RR simply picks the first process in the queue (FIFO)
    return readyQueue.length > 0 ? readyQueue[0] : null;
  }

  shouldPreempt(_currentProcess: InternalProcess, _readyQueue: InternalProcess[], timeRunning: number, _currentTime: number): boolean {
    // Preempt if time quantum is exhausted
    return timeRunning >= this.timeQuantum;
  }
}
