/**
 * FCFS Algorithm Tests
 */

import { describe, it, expect } from 'vitest';
import { FCFS } from '@algorithms/NonPreemptive/FCFS';
import { IProcess, ScheduleEvent } from '@models/types';
import * as fixtures from '../fixtures/testCases';

describe('FCFS (First Come First Served)', () => {
  it('should process single process correctly', () => {
    const algo = new FCFS(fixtures.singleProcess);
    const eventLog = algo.simulate();

    expect(eventLog).toHaveLength(1);
    expect(eventLog[0].pid).toBe('P1');
    expect(eventLog[0].startTime).toBe(0);
    expect(eventLog[0].endTime).toBe(5);
    expect(eventLog[0].eventType).toBe('run');
  });

  it('should schedule in arrival order', () => {
    const algo = new FCFS(fixtures.simpleTest);
    const eventLog = algo.simulate();

    // Should have 3 run events
    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(3);

    // Check order and timing
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[0].startTime).toBe(0);
    expect(runEvents[0].endTime).toBe(8);

    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[1].startTime).toBe(8);
    expect(runEvents[1].endTime).toBe(12);

    expect(runEvents[2].pid).toBe('P3');
    expect(runEvents[2].startTime).toBe(12);
    expect(runEvents[2].endTime).toBe(14);
  });

  it('should handle same arrival time with FIFO order', () => {
    const algo = new FCFS(fixtures.sameArrivalTime);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(3);

    // All arrive at time 0, should execute in input order
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[2].pid).toBe('P3');
  });

  it('should add idle time when process arrives later', () => {
    const algo = new FCFS(fixtures.gapTest);
    const eventLog = algo.simulate();

    // Should have idle event between P1 and P2
    const idleEvents = eventLog.filter((e) => e.eventType === 'idle');
    expect(idleEvents.length).toBeGreaterThan(0);

    // Check idle duration
    const idle = idleEvents[0];
    expect(idle.startTime).toBe(2);
    expect(idle.endTime).toBe(10);
  });

  it('should maintain non-preemptive behavior', () => {
    const processes: IProcess[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 0 },
      { pid: 'P2', arrivalTime: 1, burstTime: 1, priority: 0 }
    ];
    const algo = new FCFS(processes);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // P1 should complete fully before P2 starts (no preemption)
    expect(runEvents[0].endTime).toBe(10);
    expect(runEvents[1].startTime).toBe(10);
  });

  it('should handle many processes', () => {
    const algo = new FCFS(fixtures.manyProcesses);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(5);

    // Each should take 1 unit of time
    for (let i = 0; i < 5; i++) {
      expect(runEvents[i].endTime - runEvents[i].startTime).toBe(1);
    }
  });

  it('should handle equal burst times in FIFO order', () => {
    const algo = new FCFS(fixtures.equalBursts);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');

    // Should maintain input order
    expect(runEvents[0].pid).toBe('P1');
    expect(runEvents[1].pid).toBe('P2');
    expect(runEvents[2].pid).toBe('P3');
  });

  it('should throw on invalid input', () => {
    const invalid: IProcess[] = [{ pid: '', arrivalTime: 0, burstTime: 5, priority: 0 }];
    const algo = new FCFS(invalid);
    expect(() => algo.simulate()).toThrow();
  });

  it('should handle staggered arrivals', () => {
    const algo = new FCFS(fixtures.staggeredArrivals);
    const eventLog = algo.simulate();

    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    expect(runEvents).toHaveLength(3);

    // P1: 0-4, P2: 4-6, P3: 6-9
    expect(runEvents[0].endTime).toBe(4);
    expect(runEvents[1].startTime).toBe(4);
    expect(runEvents[1].endTime).toBe(6);
    expect(runEvents[2].startTime).toBe(6);
    expect(runEvents[2].endTime).toBe(9);
  });
});
