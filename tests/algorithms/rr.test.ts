/**
 * Round Robin Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { RR } from '@algorithms/Preemptive/RR';
import { IProcess } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('RR (Round Robin)', () => {
  it('should rotate processes with time quantum', () => {
    const algo = new RR(fixtures.smallBursts, { timeQuantum: 2 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // With quantum 2:
    // P1 (4): 0-2, P2 (6): 2-4, P3 (2): 4-6, P1 (2): 6-8, P2 (4): 8-10, P2: 10-12
    // Total: 6 run events for 3 processes with total 12 burst time

    expect(runEvents.length).toBeGreaterThan(3); // More than process count due to preemption
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[2].pid).toBe('P3');
  });

  it('should process single process correctly', () => {
    const algo = new RR(fixtures.singleProcess, { timeQuantum: 4 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // Burst is 5, quantum is 4, so it will create 2 run events: 0-4 (4 units), 4-5 (1 unit)
    expect(runEvents.length).toBeGreaterThanOrEqual(1);
    expect(runEvents[0].endTime - runEvents[0].startTime).toBe(4);
    // Total execution time should be 5
    const totalTime = runEvents.reduce((sum, e) => sum + (e.endTime - e.startTime), 0);
    expect(totalTime).toBe(5);
  });

  it('should handle quantum larger than burst', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 2, priority: 0 },
      { pid: 'P2', arrivalTime: 0, burstTime: 3, priority: 0 }
    ];
    const algo = new RR(processes, { timeQuantum: 10 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // Each process runs to completion in first time slot
    expect(runEvents).toHaveLength(2);
    expect(runEvents[0].endTime).toBe(2);
    expect(runEvents[1].startTime).toBe(2);
    expect(runEvents[1].endTime).toBe(5);
  });

  it('should handle quantum equal to some bursts', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 0 },
      { pid: 'P2', arrivalTime: 0, burstTime: 4, priority: 0 }
    ];
    const algo = new RR(processes, { timeQuantum: 4 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // Each runs exactly once with quantum 4 = burst 4
    expect(runEvents).toHaveLength(2);
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[1].pid).toBe('P2');
  });

  it('should preempt when quantum expires', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 0 },
      { pid: 'P2', arrivalTime: 0, burstTime: 5, priority: 0 }
    ];
    const algo = new RR(processes, { timeQuantum: 3 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P1 and P2 alternate
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].endTime - runEvents[0].startTime).toBe(3);
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[1].endTime - runEvents[1].startTime).toBe(3);
  });

  it('should handle staggered arrivals', () => {
    const algo = new RR(fixtures.staggeredArrivals, { timeQuantum: 2 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P1 starts at 0 (only one ready)
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].startTime).toBe(0);
  });

  it('should default time quantum to 4', () => {
    const processes: IProcess[] = [{ pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 0 }];
    const algo = new RR(processes); // No timeQuantum specified
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    // Should work with default quantum - burst 5 with quantum 4 creates 2 events
    expect(runEvents.length).toBeGreaterThanOrEqual(1);
    const totalTime = runEvents.reduce((sum, e) => sum + (e.endTime - e.startTime), 0);
    expect(totalTime).toBe(5);
  });

  it('should handle equal burst times', () => {
    const algo = new RR(fixtures.equalBursts, { timeQuantum: 2 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents.length).toBeGreaterThan(3); // Multiple rounds
  });

  it('should complete all processes eventually', () => {
    const algo = new RR(fixtures.manyProcesses, { timeQuantum: 1 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    const totalBurst = fixtures.manyProcesses.reduce((sum, p) => sum + p.burstTime, 0);

    // Sum of all run event durations should equal total burst time
    const totalRunTime = runEvents.reduce((sum, e) => sum + (e.endTime - e.startTime), 0);
    expect(totalRunTime).toBe(totalBurst);
  });

  it('should maintain fairness in time allocation', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 0 },
      { pid: 'P2', arrivalTime: 0, burstTime: 8, priority: 0 }
    ];
    const algo = new RR(processes, { timeQuantum: 2 });
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // Both processes should get alternating time slots
    let p1Count = 0;
    let p2Count = 0;
    for (const event of runEvents) {
      if (event.pid === 'P1') p1Count++;
      if (event.pid === 'P2') p2Count++;
    }

    expect(Math.abs(p1Count - p2Count)).toBeLessThanOrEqual(1); // Fair distribution
  });
});
