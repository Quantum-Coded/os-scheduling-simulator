import { describe, it, expect } from 'vitest';
import { FCFS } from '../../src/algorithms/NonPreemptive/fcfs';
import { IProcess } from '../../src/models/types';

describe('FCFS Advanced I/O Features', () => {
  it('should correctly schedule alternating CPU and I/O bursts', () => {
    const processes: IProcess[] = [
      { 
        pid: 'P1', 
        arrivalTime: 0, 
        burstTime: 0, // Ignored 
        priority: 0,
        bursts: [
          { type: 'cpu', duration: 4 },
          { type: 'io', duration: 2 },
          { type: 'cpu', duration: 3 }
        ]
      },
      { 
        pid: 'P2', 
        arrivalTime: 0, 
        burstTime: 2, 
        priority: 0 
      }
    ];

    const fcfs = new FCFS(processes, { contextSwitchTime: 1 });
    const events = fcfs.simulate();

    // P1 runs CPU 0-4
    expect(events[0].pid).toBe('P1');
    expect(events[0].eventType).toBe('run');
    expect(events[0].startTime).toBe(0);
    expect(events[0].endTime).toBe(4);

    // CS to P2
    expect(events[1].pid).toBe('P2');
    expect(events[1].eventType).toBe('context_switch');
    expect(events[1].startTime).toBe(4);
    expect(events[1].endTime).toBe(5);

    // P2 runs CPU 5-7
    expect(events[2].pid).toBe('P2');
    expect(events[2].eventType).toBe('run');
    expect(events[2].startTime).toBe(5);
    expect(events[2].endTime).toBe(7);

    // P1 was doing IO from 4-6. It finishes at 6.
    // It is ready at 6. BUT P2 is running until 7.
    // So P1's next CPU burst starts after P2 finishes (with CS)
    
    // CS to P1
    expect(events[3].pid).toBe('P1');
    expect(events[3].eventType).toBe('context_switch');
    expect(events[3].startTime).toBe(7);
    expect(events[3].endTime).toBe(8);

    // P1 runs CPU 8-11
    expect(events[4].pid).toBe('P1');
    expect(events[4].eventType).toBe('run');
    expect(events[4].startTime).toBe(8);
    expect(events[4].endTime).toBe(11);
  });
});
