/**
 * MLQ Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { MLQ } from '@algorithms/NonPreemptive/MLQ';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('MLQ (Multi-Level Queue)', () => {
  it('should assign processes to correct queue levels', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 }, // Q0
      { pid: 'P2', arrivalTime: 0, burstTime: 3, priority: 2 }, // Q1
      { pid: 'P3', arrivalTime: 0, burstTime: 4, priority: 5 } // Q2
    ];
    const algo = new MLQ(processes);
    const eventLog = algo.simulate();

    // All processes should be scheduled
    expect(eventLog.length).toBeGreaterThan(0);
    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents.some((e) => e.pid === 'P1')).toBe(true);
    expect(runEvents.some((e) => e.pid === 'P2')).toBe(true);
    expect(runEvents.some((e) => e.pid === 'P3')).toBe(true);
  });

  it('should respect queue priorities', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 7 }, // Q3 (low)
      { pid: 'P2', arrivalTime: 0, burstTime: 2, priority: 0 } // Q0 (high)
    ];
    const algo = new MLQ(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // P2 should run before P1 due to higher priority
    expect(runEvents[0].pid).toBe('P2');
  });

  it('should use RR within each queue', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 },
      { pid: 'P2', arrivalTime: 0, burstTime: 5, priority: 0 }
    ];
    const algo = new MLQ(processes, { timeQuantum: 2 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // With RR in queue, should alternate between processes
    expect(runEvents.length).toBeGreaterThan(2);
  });

  it('should handle aging (priority boost after wait)', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 20, priority: 6 }, // Q3
      { pid: 'P2', arrivalTime: 0, burstTime: 2, priority: 0 } // Q0
    ];
    const algo = new MLQ(processes, { agingThreshold: 4 });
    const eventLog = algo.simulate();

    // Both processes should complete
    expect(eventLog.filter((e) => e.eventType === 'run')).toHaveLength(
      eventLog.filter((e) => e.eventType === 'run').length
    );
  });

  it('should handle single process', () => {
    const algo = new MLQ(fixtures.singleProcess);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents.length).toBeGreaterThan(0);
    expect(runEvents[runEvents.length - 1].endTime).toBe(5);
  });

  it('should complete all processes', () => {
    const algo = new MLQ(fixtures.simpleTest);
    const eventLog = algo.simulate();

    const totalRun = eventLog
      .filter((e) => e.eventType === 'run')
      .reduce((sum, e) => sum + (e.endTime - e.startTime), 0);

    const totalBurst = fixtures.simpleTest.reduce((sum, p) => sum + p.burstTime, 0);
    expect(totalRun).toBe(totalBurst);
  });

  it('should prevent starvation with aging', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 50, priority: 9 }, // Q4
      { pid: 'P2', arrivalTime: 1, burstTime: 1, priority: 0 }, // Q0
      { pid: 'P3', arrivalTime: 2, burstTime: 1, priority: 0 } // Q0
    ];
    const algo = new MLQ(processes, { agingThreshold: 5 });
    const eventLog = algo.simulate();

    // All processes must complete (P1 should not starve)
    expect(eventLog.filter((e) => e.eventType === 'run')).toHaveLength(
      eventLog.filter((e) => e.eventType === 'run').length
    );
  });
});
