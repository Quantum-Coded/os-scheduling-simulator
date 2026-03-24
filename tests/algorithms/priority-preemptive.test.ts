/**
 * Priority Scheduling Tests (Preemptive)
 */

import { describe, it, expect } from 'vitest';
import { PriorityPreemptive } from '@algorithms/Preemptive/PriorityPreemptive';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('Priority Scheduling (Preemptive)', () => {
  it('should preempt on higher priority arrival', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 2 },
      { pid: 'P2', arrivalTime: 2, burstTime: 5, priority: 0 }
    ];
    const algo = new PriorityPreemptive(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P1 starts, then P2 preempts
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime).toBe(2);
    expect(runEvents[1].pid).toBe('P2');
  });

  it('should not preempt on lower priority arrival', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 10, priority: 2 }
    ];
    const algo = new PriorityPreemptive(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P1 continues despite P2 arriving
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime).toBe(5);
  });

  it('should handle single process', () => {
    const algo = new PriorityPreemptive(fixtures.singleProcess);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(1);
  });

  it('should use FIFO for equal priority', () => {
    const algo = new PriorityPreemptive(fixtures.equalPriority);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // All have priority 1, should run in arrival order
    expect(runEvents[0].pid).toBe('P1');
  });

  it('should handle priority with staggered arrivals', () => {
    const algo = new PriorityPreemptive(fixtures.priorityStaggered);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents.length).toBeGreaterThan(0);

    // Check all processes are scheduled
    const pids = new Set(runEvents.map((e) => e.pid));
    expect(pids.size).toBe(3);
  });

  it('should complete all processes', () => {
    const algo = new PriorityPreemptive(fixtures.priorityTest);
    const eventLog = algo.simulate();

    const totalRun = eventLog
      .filter((e) => e.eventType === 'run')
      .reduce((sum, e) => sum + (e.endTime - e.startTime), 0);

    const totalBurst = fixtures.priorityTest.reduce((sum, p) => sum + p.burstTime, 0);
    expect(totalRun).toBe(totalBurst);
  });

  it('should handle multiple preemptions', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 20, priority: 2 },
      { pid: 'P2', arrivalTime: 3, burstTime: 5, priority: 1 },
      { pid: 'P3', arrivalTime: 6, burstTime: 3, priority: 0 }
    ];
    const algo = new PriorityPreemptive(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // Should have multiple preemption events
    expect(runEvents.length).toBeGreaterThan(3);
  });
});
