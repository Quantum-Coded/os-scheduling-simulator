/**
 * Process class representing a process in the scheduling system
 */

import { IProcess, BurstSequence } from './types';

export class Process implements IProcess {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  bursts?: BurstSequence[];
  priority: number;
  ioTime?: number;
  color?: string;
  metadata?: Record<string, any>;

  /**
   * Create a new Process
   */
  constructor(data: IProcess) {
    this.pid = data.pid;
    this.arrivalTime = data.arrivalTime;
    this.burstTime = data.burstTime;
    this.bursts = data.bursts;
    this.priority = data.priority;
    this.ioTime = data.ioTime;
    this.color = data.color;
    this.metadata = data.metadata;
  }

  /**
   * Validate the process data
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.pid || typeof this.pid !== 'string') {
      errors.push('Process ID must be a non-empty string');
    }

    if (typeof this.arrivalTime !== 'number' || this.arrivalTime < 0) {
      errors.push('Arrival time must be a non-negative number');
    }

    if (typeof this.burstTime !== 'number' || this.burstTime <= 0) {
      errors.push('Burst time must be a positive number');
    }

    if (typeof this.priority !== 'number') {
      errors.push('Priority must be a number');
    }

    if (this.bursts && !Array.isArray(this.bursts)) {
      errors.push('Bursts must be an array');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Get total CPU time from bursts if available, otherwise use burstTime
   */
  getTotalCpuTime(): number {
    if (this.bursts) {
      return this.bursts.filter((b) => b.type === 'cpu').reduce((sum, b) => sum + b.duration, 0);
    }
    return this.burstTime;
  }

  /**
   * Get total I/O time from bursts if available, otherwise use ioTime
   */
  getTotalIoTime(): number {
    if (this.bursts) {
      return this.bursts.filter((b) => b.type === 'io').reduce((sum, b) => sum + b.duration, 0);
    }
    return this.ioTime ?? 0;
  }

  /**
   * Create a copy of this process
   */
  clone(): Process {
    return new Process({
      ...this,
      bursts: this.bursts ? [...this.bursts] : undefined,
      metadata: this.metadata ? { ...this.metadata } : undefined
    });
  }

  /**
   * Convert process to plain object
   */
  toJSON(): IProcess {
    return {
      pid: this.pid,
      arrivalTime: this.arrivalTime,
      burstTime: this.burstTime,
      bursts: this.bursts,
      priority: this.priority,
      ioTime: this.ioTime,
      color: this.color,
      metadata: this.metadata
    };
  }
}
