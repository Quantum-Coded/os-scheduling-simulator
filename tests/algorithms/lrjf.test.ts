/**
 * LRJF Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { LRJF } from '@algorithms/Preemptive/LRJF';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('LRJF (Longest Remaining Job First)', () => {
  it('should select longest remaining time', () => {
    const algo = new LRJF(fixtures.varyingBursts);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P2 has longest (10), should run first
    expect(runEvents[0].pid).toBe('P2');
  });

  it('should preempt on longer arrival', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 3, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 10, priority: 0 }
    ];
    const algo = new LRJF(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P1 starts (3 remaining), gets preempted when P2 arrives with 10 remaining
    expect(runEvents.length).toBeGreaterThan(1);
    expect(runEvents.some((e) => e.pid === 'P1')).toBe(true);
    expect(runEvents.some((e) => e.pid === 'P2')).toBe(true);
  });

  it('should not preempt on shorter arrival', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 0 }
    ];
    const algo = new LRJF(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P1 with 10 remaining continues despite P2 with 3 arriving
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime).toBe(10);
  });

  it('should handle single process', () => {
    const algo = new LRJF(fixtures.singleProcess);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(1);
    expect(runEvents[0].endTime).toBe(5);
  });

  it('should handle same arrival time', () => {
    const algo = new LRJF(fixtures.sameArrivalTime);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P2 has longest (6)
    expect(runEvents[0].pid).toBe('P2');
  });

  it('should complete all processes', () => {
    const algo = new LRJF(fixtures.simpleTest);
    const eventLog = algo.simulate();

    const totalRun = eventLog
      .filter((e) => e.eventType === 'run')
      .reduce((sum, e) => sum + (e.endTime - e.startTime), 0);

    const totalBurst = fixtures.simpleTest.reduce((sum, p) => sum + p.burstTime, 0);
    expect(totalRun).toBe(totalBurst);
  });
});
