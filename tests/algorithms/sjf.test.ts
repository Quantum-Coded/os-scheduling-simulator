/**
 * SJF Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { SJF } from '@algorithms/NonPreemptive/SJF';
import { IProcess, ScheduleEvent } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('SJF (Shortest Job First)', () => {
  it('should select shortest burst process first', () => {
    const algo = new SJF(fixtures.simpleTest);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(3);

    // At time 0, all have arrived (P2 at 1, P3 at 2 haven't yet)
    // P1 has burst 8 - it runs first
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].startTime).toBe(0);
    expect(runEvents[0].endTime).toBe(8);

    // At time 8, P2 (burst 4) and P3 (burst 2) are ready
    // P3 has shortest burst (2)
    expect(runEvents[1].pid).toBe('P3');
    expect(runEvents[1].startTime).toBe(8);
    expect(runEvents[1].endTime).toBe(10);

    // P2 runs last
    expect(runEvents[2].pid).toBe('P2');
    expect(runEvents[2].startTime).toBe(10);
    expect(runEvents[2].endTime).toBe(14);
  });

  it('should process single process', () => {
    const algo = new SJF(fixtures.singleProcess);
    const eventLog = algo.simulate();

    expect(eventLog).toHaveLength(1);
    expect(eventLog[0].eventType).toBe('run');
  });

  it('should handle same arrival time with shortest first', () => {
    const algo = new SJF(fixtures.sameArrivalTime);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // All arrive at 0: P3 (2), P1 (3), P2 (6)
    // Should run in order: P3, P1, P2
    expect(runEvents[0].pid).toBe('P3');
    expect(runEvents[1].pid).toBe('P1');
    expect(runEvents[2].pid).toBe('P2');
  });

  it('should not preempt longer jobs on new arrival', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 0 },
      { pid: 'P2', arrivalTime: 5, burstTime: 2, priority: 0 }
    ];
    const algo = new SJF(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P1 starts first and runs to completion (non-preemptive)
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime).toBe(10);

    // P2 runs after P1 completes
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[1].startTime).toBe(10);
  });

  it('should use FIFO for tie-breaking equal bursts', () => {
    const algo = new SJF(fixtures.equalBursts);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // All have burst 5, different arrivals: P1(0), P2(1), P3(2)
    // P1 runs first (arrives first, tied burst)
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[2].pid).toBe('P3');
  });

  it('should wait for process arrival', () => {
    const algo = new SJF(fixtures.gapTest);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P1 (AT=0, BT=2) runs first
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime).toBe(2);

    // At t=2, CPU is idle until P2 arrives at 10
    // Next event should be P3 (BT=1) which is shorter than P2 (BT=3)
    // P3 arrives at 11, P2 at 10, so P2 starts first
    // But P3 has shorter burst (1 vs 3), so P3 should run before P2 completes
    expect(runEvents.length).toBeGreaterThanOrEqual(2);

    // Find the first occurrence of P3 and P2 after the initial P1
    const p2Events = runEvents.filter((e) => e.pid === 'P2');
    const p3Events = runEvents.filter((e) => e.pid === 'P3');

    expect(p3Events.length).toBeGreaterThan(0);
    expect(p2Events.length).toBeGreaterThan(0);
  });

  it('should handle many processes correctly', () => {
    const algo = new SJF(fixtures.manyProcesses);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(5);

    // All same burst time, all same arrival - FIFO order
    for (let i = 0; i < 5; i++) {
      expect(runEvents[i].pid).toBe(`P${i + 1}`);
    }
  });

  it('should select based on burst time not arrival time', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
      { pid: 'P2', arrivalTime: 0, burstTime: 3, priority: 0 },
      { pid: 'P3', arrivalTime: 0, burstTime: 4, priority: 0 }
    ];
    const algo = new SJF(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // Should run in order: P2 (3), P3 (4), P1 (5)
    expect(runEvents[0].pid).toBe('P2');
    expect(runEvents[1].pid).toBe('P3');
    expect(runEvents[2].pid).toBe('P1');
  });

  it('should handle staggered arrivals', () => {
    const algo = new SJF(fixtures.staggeredArrivals);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(3);

    // P1 (AT=0, BT=4) runs first
    expect(runEvents[0].pid).toBe('P1');

    // At t=4: P2 (BT=2), P3 (BT=3) - P2 shorter
    expect(runEvents[1].pid).toBe('P2');

    // P3 runs last
    expect(runEvents[2].pid).toBe('P3');
  });
});
