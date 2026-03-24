/**
 * LJF Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { LJF } from '@algorithms/NonPreemptive/LJF';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('LJF (Longest Job First)', () => {
  it('should select longest burst first', () => {
    const algo = new LJF(fixtures.varyingBursts);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P2 (10) longest, should run first
    expect(runEvents[0].pid).toBe('P2');
    expect(runEvents[0].startTime).toBe(0);
    expect(runEvents[0].endTime).toBe(10);

    // P1 (5) next
    expect(runEvents[1].pid).toBe('P1');
    expect(runEvents[1].startTime).toBe(10);
    expect(runEvents[1].endTime).toBe(15);

    // P3 (3) last
    expect(runEvents[2].pid).toBe('P3');
    expect(runEvents[2].startTime).toBe(15);
    expect(runEvents[2].endTime).toBe(18);
  });

  it('should be non-preemptive', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 10, priority: 0 }
    ];
    const algo = new LJF(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P1 with 5 starts first (arrived first), runs to completion
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime).toBe(5);
    // P2 with 10 runs after
    expect(runEvents[1].pid).toBe('P2');
  });

  it('should handle single process', () => {
    const algo = new LJF(fixtures.singleProcess);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(1);
    expect(runEvents[0].endTime).toBe(5);
  });

  it('should handle same arrival time', () => {
    const algo = new LJF(fixtures.sameArrivalTime);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P2 (6) longest, should run first
    expect(runEvents[0].pid).toBe('P2');
    expect(runEvents[0].startTime).toBe(0);
    expect(runEvents[0].endTime).toBe(6);
  });

  it('should handle staggered arrivals', () => {
    const algo = new LJF(fixtures.staggeredArrivals);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents.length).toBeGreaterThan(0);

    // P1 (4) runs first
    expect(runEvents[0].pid).toBe('P1');
    // At t=4: P2 (2), P3 (3) arrives at t=4 - P3 is longer
    expect(runEvents[1].pid).toBe('P3');
  });

  it('should complete all processes', () => {
    const algo = new LJF(fixtures.simpleTest);
    const eventLog = algo.simulate();

    const pids = new Set(eventLog.filter((e) => e.eventType === 'run').map((e) => e.pid));
    expect(pids.size).toBe(3);
    expect(pids.has('P1')).toBe(true);
    expect(pids.has('P2')).toBe(true);
    expect(pids.has('P3')).toBe(true);
  });
});
