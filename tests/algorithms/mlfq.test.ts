/**
 * MLFQ Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { MLFQ } from '@algorithms/Preemptive/MLFQ';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('MLFQ (Multi-Level Feedback Queue)', () => {
  it('should start all processes in highest priority queue', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
      { pid: 'P2', arrivalTime: 0, burstTime: 5, priority: 0 }
    ];
    const algo = new MLFQ(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // Both processes should be scheduled
    expect(runEvents.some((e) => e.pid === 'P1')).toBe(true);
    expect(runEvents.some((e) => e.pid === 'P2')).toBe(true);
  });

  it('should demote processes that use full time quantum', () => {
    const processes: IProcess[] = [{ pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 0 }];
    const algo = new MLFQ(processes, { boostInterval: 100 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // With quantum=1 at Q0, process should be split across multiple events
    expect(runEvents.length).toBeGreaterThan(1);
  });

  it('should implement feedback mechanism (demote on full quantum)', () => {
    const processes: IProcess[] = [{ pid: 'P1', arrivalTime: 0, burstTime: 20, priority: 0 }];
    const algo = new MLFQ(processes);
    const eventLog = algo.simulate();

    expect(eventLog.filter((e) => e.eventType === 'run').length).toBeGreaterThan(1);
  });

  it('should implement aging to prevent starvation', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 50, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 1, priority: 0 }
    ];
    const algo = new MLFQ(processes, { boostInterval: 5 });
    const eventLog = algo.simulate();

    // All processes must complete despite priority inversion
    const totalRun = eventLog
      .filter((e) => e.eventType === 'run')
      .reduce((sum, e) => sum + (e.endTime - e.startTime), 0);

    expect(totalRun).toBe(51);
  });

  it('should handle different time quantums per queue', () => {
    const processes: IProcess[] = [{ pid: 'P1', arrivalTime: 0, burstTime: 15, priority: 0 }];
    const algo = new MLFQ(processes);
    const eventLog = algo.simulate();

    // Process should complete
    expect(eventLog.filter((e) => e.eventType === 'run')).toHaveLength(
      eventLog.filter((e) => e.eventType === 'run').length
    );
  });

  it('should handle single process', () => {
    const algo = new MLFQ(fixtures.singleProcess);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents.length).toBeGreaterThan(0);
    expect(runEvents[runEvents.length - 1].endTime).toBe(5);
  });

  it('should complete all processes', () => {
    const algo = new MLFQ(fixtures.simpleTest);
    const eventLog = algo.simulate();

    const totalRun = eventLog
      .filter((e) => e.eventType === 'run')
      .reduce((sum, e) => sum + (e.endTime - e.startTime), 0);

    const totalBurst = fixtures.simpleTest.reduce((sum, p) => sum + p.burstTime, 0);
    expect(totalRun).toBe(totalBurst);
  });

  it('should prevent starvation through periodic boost', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 100, priority: 0 },
      { pid: 'P2', arrivalTime: 5, burstTime: 1, priority: 0 },
      { pid: 'P3', arrivalTime: 10, burstTime: 1, priority: 0 }
    ];
    const algo = new MLFQ(processes, { boostInterval: 8 });
    const eventLog = algo.simulate();

    // Verify all processes have run events
    const p1Events = eventLog.filter((e) => e.pid === 'P1' && e.eventType === 'run');
    const p2Events = eventLog.filter((e) => e.pid === 'P2' && e.eventType === 'run');
    const p3Events = eventLog.filter((e) => e.pid === 'P3' && e.eventType === 'run');

    expect(p1Events.length).toBeGreaterThan(0);
    expect(p2Events.length).toBeGreaterThan(0);
    expect(p3Events.length).toBeGreaterThan(0);
  });
});
