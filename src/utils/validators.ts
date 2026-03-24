/**
 * Core utility functions for validation, constants, and helpers
 */

import { IProcess } from '@models/types';

/**
 * Validate a process object
 */
export function validateProcess(process: IProcess): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!process.pid || typeof process.pid !== 'string') {
    errors.push('Process ID must be a non-empty string');
  }

  if (typeof process.arrivalTime !== 'number' || process.arrivalTime < 0) {
    errors.push('Arrival time must be a non-negative number');
  }

  if (typeof process.burstTime !== 'number' || process.burstTime <= 0) {
    errors.push('Burst time must be a positive number');
  }

  if (typeof process.priority !== 'number') {
    errors.push('Priority must be a number');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate a list of processes
 */
export function validateProcessList(processes: IProcess[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!Array.isArray(processes) || processes.length === 0) {
    return { valid: false, errors: ['Processes must be a non-empty array'] };
  }

  const pids = new Set<string>();

  for (const process of processes) {
    const validation = validateProcess(process);
    if (!validation.valid) {
      errors.push(...validation.errors);
    }

    if (pids.has(process.pid)) {
      errors.push(`Duplicate process ID: ${process.pid}`);
    }
    pids.add(process.pid);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate time quantum (for RR, MLFQ)
 */
export function validateTimeQuantum(quantum: number | undefined): {
  valid: boolean;
  error?: string;
} {
  if (quantum === undefined) {
    return { valid: true };
  }

  if (typeof quantum !== 'number' || quantum <= 0) {
    return { valid: false, error: 'Time quantum must be a positive number' };
  }

  return { valid: true };
}

/**
 * Validate context switch time
 */
export function validateContextSwitchTime(time: number | undefined): {
  valid: boolean;
  error?: string;
} {
  if (time === undefined) {
    return { valid: true };
  }

  if (typeof time !== 'number' || time < 0) {
    return { valid: false, error: 'Context switch time must be a non-negative number' };
  }

  return { valid: true };
}
