import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess } from '@models/types';

export class FCFS extends AdvancedSchedulingAlgorithm {
  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'FCFS';
  }

  pickNextProcess(readyQueue: InternalProcess[], _currentTime: number): InternalProcess | null {
    // The engine maintains readyQueue in FIFO order natively, handling I/O and dependencies
    return readyQueue.length > 0 ? readyQueue[0] : null;
  }

  shouldPreempt(
    _currentProcess: InternalProcess, 
    _readyQueue: InternalProcess[], 
    _timeRunning: number, 
    _currentTime: number
  ): boolean {
    // FCFS is non-preemptive
    return false;
  }
}
