/**
 * LJF (Longest Job First) Scheduling Algorithm
 * Non-preemptive: Processes run to completion, longest burst time selected first
 */

import { AdvancedSchedulingAlgorithm } from '../advanced_base';
import { InternalProcess } from '../base';
import { IProcess } from '@models/types';

export class LJF extends AdvancedSchedulingAlgorithm {
  constructor(processes: IProcess[], options = {}) {
    super(processes, options);
    this.algorithmName = 'LJF';
  }

  pickNextProcess(readyQueue: InternalProcess[], _currentTime: number): InternalProcess | null {
    if (readyQueue.length === 0) return null;
    
    // LJF picks the one with the longest current burst time
    // Tie-breaking by arrival time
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

  shouldPreempt(): boolean {
    return false; // Non-preemptive
  }
}
