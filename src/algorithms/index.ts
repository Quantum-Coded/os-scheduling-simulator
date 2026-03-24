/**
 * Algorithm registry and factory
 * Central point for accessing all algorithm implementations
 */

import { IProcess, AlgorithmType, AlgorithmOptions, ScheduleEvent } from '@models/types';
import { SchedulingAlgorithm } from './base';

// Algorithm implementations - Phase 2
import { FCFS } from './NonPreemptive/FCFS';
import { SJF } from './NonPreemptive/SJF';
import { RoundRobin as RR } from './Preemptive/RR';
import { SRTF } from './Preemptive/SRTF';

// Algorithm implementations - Phase 3
import { LJF } from './NonPreemptive/LJF';
import { Priority } from './NonPreemptive/Priority';
import { HRRN } from './NonPreemptive/HRRN';
import { LRJF } from './Preemptive/LRJF';
import { PriorityPreemptive } from './Preemptive/PriorityPreemptive';

// Algorithm implementations - Phase 4
import { MLQ } from './NonPreemptive/MLQ';
import { MLFQ } from './Preemptive/MLFQ';

export {
  FCFS, SJF, RR, SRTF, LJF, Priority, HRRN, LRJF, PriorityPreemptive, MLQ, MLFQ
};



/**
 * Create an algorithm instance by name
 */
export function createAlgorithm(
  algorithmType: AlgorithmType,
  processes: IProcess[],
  options: AlgorithmOptions = {}
): SchedulingAlgorithm {
  switch (algorithmType) {
    case 'FCFS':
      return new FCFS(processes, options);
    case 'SJF':
      return new SJF(processes, options);
    case 'RR':
      return new RR(processes, options);
    case 'SRTF':
      return new SRTF(processes, options);
    case 'LJF':
      return new LJF(processes, options);
    case 'Priority':
      return new Priority(processes, options);
    case 'HRRN':
      return new HRRN(processes, options);
    case 'LRJF':
      return new LRJF(processes, options);
    case 'PriorityPreemptive':
      return new PriorityPreemptive(processes, options);
    case 'MLQ':
      return new MLQ(processes, options);
    case 'MLFQ':
      return new MLFQ(processes, options);
    default:
      throw new Error(`Unknown algorithm: ${algorithmType}`);
  }
}

/**
 * Get list of available algorithms
 */
export function getAvailableAlgorithms(): AlgorithmType[] {
  return [
    'FCFS',
    'SJF',
    'LJF',
    'Priority',
    'RR',
    'SRTF',
    'LRJF',
    'PriorityPreemptive',
    'HRRN',
    'MLQ',
    'MLFQ'
  ];
}

/**
 * Run multiple algorithms and return all results
 */
export function simulateMultiple(
  algorithms: AlgorithmType[],
  processes: IProcess[],
  options: AlgorithmOptions = {}
): { algorithm: AlgorithmType; eventLog: ScheduleEvent[] }[] {
  return algorithms.map((algo) => {
    const instance = createAlgorithm(algo, processes, options);
    const eventLog = instance.simulate();
    return { algorithm: algo, eventLog };
  });
}
