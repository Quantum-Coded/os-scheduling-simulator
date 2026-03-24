/**
 * Test fixtures: Canonical test cases for scheduling algorithms
 */

import { IProcess } from '@models/types';

/**
 * Simple test case: 3 processes, P1 arrives first
 * P1 (AT=0, BT=8), P2 (AT=1, BT=4), P3 (AT=2, BT=2)
 * Expected FCFS: P1 (0-8), P2 (8-12), P3 (12-14)
 */
export const simpleTest: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 0 },
  { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 0 },
  { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 0 }
];

/**
 * Single process test
 */
export const singleProcess: IProcess[] = [{ pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 }];

/**
 * Same arrival time test (all arrive at time 0)
 * Tests FIFO ordering within same arrival
 */
export const sameArrivalTime: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 3, priority: 0 },
  { pid: 'P2', arrivalTime: 0, burstTime: 6, priority: 0 },
  { pid: 'P3', arrivalTime: 0, burstTime: 2, priority: 0 }
];

/**
 * Gap test: Process arrives while CPU is idle
 * Tests idle time handling
 */
export const gapTest: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 2, priority: 0 },
  { pid: 'P2', arrivalTime: 10, burstTime: 3, priority: 0 },
  { pid: 'P3', arrivalTime: 11, burstTime: 1, priority: 0 }
];

/**
 * Equal burst times test
 * For SJF, should use FIFO for tie-breaking
 */
export const equalBursts: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
  { pid: 'P2', arrivalTime: 1, burstTime: 5, priority: 0 },
  { pid: 'P3', arrivalTime: 2, burstTime: 5, priority: 0 }
];

/**
 * Small bursts test: Good for RR testing
 */
export const smallBursts: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 0 },
  { pid: 'P2', arrivalTime: 0, burstTime: 6, priority: 0 },
  { pid: 'P3', arrivalTime: 0, burstTime: 2, priority: 0 }
];

/**
 * Staggered arrivals test
 */
export const staggeredArrivals: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 0 },
  { pid: 'P2', arrivalTime: 2, burstTime: 2, priority: 0 },
  { pid: 'P3', arrivalTime: 4, burstTime: 3, priority: 0 }
];

/**
 * Large burst times
 */
export const largeBursts: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 20, priority: 0 },
  { pid: 'P2', arrivalTime: 5, burstTime: 15, priority: 0 },
  { pid: 'P3', arrivalTime: 10, burstTime: 10, priority: 0 }
];

/**
 * Many small processes
 */
export const manyProcesses: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 1, priority: 0 },
  { pid: 'P2', arrivalTime: 0, burstTime: 1, priority: 0 },
  { pid: 'P3', arrivalTime: 0, burstTime: 1, priority: 0 },
  { pid: 'P4', arrivalTime: 0, burstTime: 1, priority: 0 },
  { pid: 'P5', arrivalTime: 0, burstTime: 1, priority: 0 }
];

/**
 * Priority-based test: Different priorities
 * P1 (priority 2), P2 (priority 0), P3 (priority 1)
 * Higher priority should run first
 */
export const priorityTest: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
  { pid: 'P2', arrivalTime: 0, burstTime: 3, priority: 0 },
  { pid: 'P3', arrivalTime: 0, burstTime: 4, priority: 1 }
];

/**
 * Priority with staggered arrival
 * Tests if higher priority arriving later preempts lower priority
 */
export const priorityStaggered: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 2 },
  { pid: 'P2', arrivalTime: 3, burstTime: 3, priority: 0 },
  { pid: 'P3', arrivalTime: 6, burstTime: 2, priority: 1 }
];

/**
 * Equal priority with different arrival times
 * Tests FIFO behavior for same priority
 */
export const equalPriority: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 1 },
  { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
  { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 1 }
];

/**
 * Varying burst times for LJF testing
 * P2 (10) should run before P1 (5) and P3 (3)
 */
export const varyingBursts: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
  { pid: 'P2', arrivalTime: 0, burstTime: 10, priority: 0 },
  { pid: 'P3', arrivalTime: 0, burstTime: 3, priority: 0 }
];

/**
 * Multi-queue test for MLQ
 * Processes assigned to different queues based on priority
 * Tests queue assignment and ordering
 */
export const multiQueueTest: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 0 }, // Q0 (system)
  { pid: 'P2', arrivalTime: 0, burstTime: 5, priority: 3 }, // Q1 (interactive)
  { pid: 'P3', arrivalTime: 0, burstTime: 4, priority: 6 }, // Q3 (batch)
  { pid: 'P4', arrivalTime: 2, burstTime: 3, priority: 2 } // Q1 (interactive)
];

/**
 * Feedback test for MLFQ
 * Processes with different burst characteristics
 * Tests queue demotion and feedback mechanism
 */
export const feedbackTest: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 15, priority: 0 }, // Long job, will be demoted
  { pid: 'P2', arrivalTime: 1, burstTime: 2, priority: 0 }, // Short job, stays high
  { pid: 'P3', arrivalTime: 3, burstTime: 1, priority: 0 } // Very short job
];

/**
 * Staggered queue test for MLQ
 * Processes arriving at different times with varying priorities
 * Tests aging and priority boost
 */
export const stagedQueueTest: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 20, priority: 8 }, // Background (Q4)
  { pid: 'P2', arrivalTime: 2, burstTime: 3, priority: 1 }, // Interactive (Q1)
  { pid: 'P3', arrivalTime: 5, burstTime: 2, priority: 0 }, // System (Q0)
  { pid: 'P4', arrivalTime: 10, burstTime: 5, priority: 4 } // Editing (Q2)
];

/**
 * Long running test for MLFQ
 * Tests starvation prevention and aging mechanism
 */
export const longRunningTest: IProcess[] = [
  { pid: 'P1', arrivalTime: 0, burstTime: 100, priority: 0 }, // Long process
  { pid: 'P2', arrivalTime: 5, burstTime: 1, priority: 0 }, // Priority jobs
  { pid: 'P3', arrivalTime: 10, burstTime: 1, priority: 0 }
];

export const testCases = {
  simple: simpleTest,
  single: singleProcess,
  sameArrival: sameArrivalTime,
  gap: gapTest,
  equalBursts: equalBursts,
  smallBursts: smallBursts,
  staggered: staggeredArrivals,
  largeBursts: largeBursts,
  many: manyProcesses,
  priority: priorityTest,
  priorityStaggered: priorityStaggered,
  equalPriority: equalPriority,
  varyingBursts: varyingBursts,
  multiQueue: multiQueueTest,
  feedback: feedbackTest,
  stagedQueue: stagedQueueTest,
  longRunning: longRunningTest
};
