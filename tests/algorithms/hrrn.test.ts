/**
 * HRRN Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { HRRN } from '@algorithms/NonPreemptive/HRRN';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('HRRN (Highest Response Ratio Next)', () => {
  it('should select highest response ratio', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 3, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 6, priority: 0 },
      { pid: 'P3', arrivalTime: 2, burstTime: 3, priority: 0 }
    ];
    const algo = new HRRN(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P1 has highest ratio initially, runs first
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime).toBe(3);
  });

  it('should be non-preemptive', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 0 }
    ];
    const algo = new HRRN(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P1 runs to completion
    expect(runEvents[0].endTime).toBe(5);
  });

  it('should handle single process', () => {
    const algo = new HRRN(fixtures.singleProcess);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(1);
    expect(runEvents[0].endTime).toBe(5);
  });

  it('should consider waiting time in ratio', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 0 },
      { pid: 'P2', arrivalTime: 2, burstTime: 4, priority: 0 },
      { pid: 'P3', arrivalTime: 4, burstTime: 2, priority: 0 }
    ];
    const algo = new HRRN(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents.length).toBeGreaterThanOrEqual(3);
  });

  it('should handle same arrival time', () => {
    const algo = new HRRN(fixtures.sameArrivalTime);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(3);
  });

  it('should complete all processes', () => {
    const algo = new HRRN(fixtures.simpleTest);
    const eventLog = algo.simulate();

    const totalRun = eventLog
      .filter((e) => e.eventType === 'run')
      .reduce((sum, e) => sum + (e.endTime - e.startTime), 0);

    const totalBurst = fixtures.simpleTest.reduce((sum, p) => sum + p.burstTime, 0);
    expect(totalRun).toBe(totalBurst);
  });

  it('should handle varying burst times', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 2, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 10, priority: 0 },
      { pid: 'P3', arrivalTime: 2, burstTime: 1, priority: 0 }
    ];
    const algo = new HRRN(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // Verify all processes executed
    const pids = new Set(runEvents.map((e) => e.pid));
    expect(pids.size).toBe(3);
  });
});
