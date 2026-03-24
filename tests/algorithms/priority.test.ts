/**
 * Priority Scheduling Tests (Non-Preemptive)
 */

import { describe, it, expect } from 'vitest';
import { Priority } from '@algorithms/NonPreemptive/Priority';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('Priority Scheduling (Non-Preemptive)', () => {
  it('should select highest priority first', () => {
    const algo = new Priority(fixtures.priorityTest);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P2 (priority 0) highest, runs first
    expect(runEvents[0].pid).toBe('P2');
    expect(runEvents[0].endTime).toBe(3);

    // P3 (priority 1) next
    expect(runEvents[1].pid).toBe('P3');
    expect(runEvents[1].endTime).toBe(7);

    // P1 (priority 2) last
    expect(runEvents[2].pid).toBe('P1');
  });

  it('should be non-preemptive', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 1 },
      { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 0 }
    ];
    const algo = new Priority(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P1 starts first (arrived first), runs to completion
    expect(runEvents[0].endTime).toBe(5);
    // P2 runs after
    expect(runEvents[1].pid).toBe('P2');
  });

  it('should handle single process', () => {
    const algo = new Priority(fixtures.singleProcess);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(1);
  });

  it('should use FIFO for equal priority', () => {
    const algo = new Priority(fixtures.equalPriority);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // All have priority 1, should run in arrival order
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[2].pid).toBe('P3');
  });

  it('should handle priority with staggered arrivals', () => {
    const algo = new Priority(fixtures.priorityStaggered);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P1 (priority 2) starts first
    expect(runEvents[0].pid).toBe('P1');
    // Runs to completion (non-preemptive)
    expect(runEvents[0].endTime).toBe(8);
  });

  it('should handle various priorities', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 3 },
      { pid: 'P2', arrivalTime: 0, burstTime: 5, priority: 1 },
      { pid: 'P3', arrivalTime: 0, burstTime: 8, priority: 2 },
      { pid: 'P4', arrivalTime: 0, burstTime: 3, priority: 0 }
    ];
    const algo = new Priority(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // Order: P4 (0), P2 (1), P3 (2), P1 (3)
    expect(runEvents[0].pid).toBe('P4');
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[2].pid).toBe('P3');
    expect(runEvents[3].pid).toBe('P1');
  });

  it('should complete all processes', () => {
    const algo = new Priority(fixtures.priorityTest);
    const eventLog = algo.simulate();

    const pids = new Set(eventLog.filter((e) => e.eventType === 'run').map((e) => e.pid));
    expect(pids.size).toBe(3);
  });
});
