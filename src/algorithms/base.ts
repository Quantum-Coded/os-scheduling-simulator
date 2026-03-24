/**
 * Base interface for all scheduling algorithms
 * All concrete algorithms must implement this interface
 */

import {
  IProcess,
  ScheduleEvent,
  ProcessMetrics,
  AggregateMetrics,
  AlgorithmOptions
} from '@models/types';

/**
 * Internal process state used during simulation
 */
export interface InternalProcess {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  remainingBurst: number;
  priority: number;
  color?: string;
  dependencies?: string[];
  bursts?: import('@models/types').BurstSequence[];
  currentBurstIndex?: number; // Tracks progress through the sequence
  currentBurstRemaining: number; // Remaining time of current CPU/IO burst
  metadata?: Record<string, any>;
  firstRunTime?: number; // Track when process first runs (for response time)
  completionTime?: number;
}

/**
 * Base class for all scheduling algorithms
 */
export abstract class SchedulingAlgorithm {
  protected algorithmName: string = 'Unknown';
  protected processes: IProcess[];
  protected options: AlgorithmOptions;

  constructor(processes: IProcess[], options: AlgorithmOptions = {}) {
    this.processes = processes;
    this.options = {
      contextSwitchTime: 0,
      priorityDirection: 'low_is_high',
      includeContextSwitchInCpuTime: false,
      ...options
    };
  }

  /**
   * Run the scheduling simulation and return event log
   * This is the main entry point that subclasses must implement
   */
  abstract simulate(): ScheduleEvent[];

  /**
   * Get the algorithm name for display
   */
  getName(): string {
    return this.algorithmName;
  }

  /**
   * Validate input processes
   */
  protected validateInputs(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.processes || this.processes.length === 0) {
      errors.push('No processes provided');
      return { valid: false, errors };
    }

    const pids = new Set<string>();
    for (const process of this.processes) {
      if (!process.pid) {
        errors.push('Process missing ID');
      } else if (pids.has(process.pid)) {
        errors.push(`Duplicate process ID: ${process.pid}`);
      }
      pids.add(process.pid);

      if (process.arrivalTime < 0) {
        errors.push(`Process ${process.pid}: arrival time cannot be negative`);
      }

      if (process.burstTime <= 0) {
        errors.push(`Process ${process.pid}: burst time must be positive`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Initialize internal process objects from input processes
   */
  protected initializeProcesses(): InternalProcess[] {
    return this.processes.map((p) => {
      const bursts = p.bursts;
      return {
        pid: p.pid,
        arrivalTime: p.arrivalTime,
        burstTime: p.burstTime,
        remainingBurst: p.burstTime,
        priority: p.priority,
        color: p.color,
        dependencies: p.dependencies || [],
        bursts: bursts,
        currentBurstIndex: bursts && bursts.length > 0 ? 0 : undefined,
        currentBurstRemaining: bursts && bursts.length > 0 ? bursts[0].duration : p.burstTime,
        metadata: p.metadata
      };
    });
  }

  /**
   * Calculate metrics from event log
   */
  protected calculateMetrics(eventLog: ScheduleEvent[]): {
    perProcessMetrics: Map<string, ProcessMetrics>;
    aggregateMetrics: AggregateMetrics;
    maxTime: number;
  } {
    const perProcessMetrics = new Map<string, ProcessMetrics>();
    const processFirstRun = new Map<string, number>();
    const processCpuTime = new Map<string, number>();
    const processIoTime = new Map<string, number>();
    const processContextSwitches = new Map<string, number>();

    // Initialize tracking maps
    for (const process of this.processes) {
      processCpuTime.set(process.pid, 0);
      processIoTime.set(process.pid, 0);
      processContextSwitches.set(process.pid, 0);
    }

    // Process event log
    let maxTime = 0;
    let previousPid: string | null = null;

    for (const event of eventLog) {
      const duration = event.endTime - event.startTime;
      maxTime = Math.max(maxTime, event.endTime);

      if (event.eventType === 'run') {
        const cpuTime = processCpuTime.get(event.pid) || 0;
        processCpuTime.set(event.pid, cpuTime + duration);

        if (!processFirstRun.has(event.pid)) {
          processFirstRun.set(event.pid, event.startTime);
        }

        // Count context switches (when different process starts running)
        if (previousPid && previousPid !== event.pid) {
          const switches = processContextSwitches.get(event.pid) || 0;
          processContextSwitches.set(event.pid, switches + 1);
        }
        previousPid = event.pid;
      } else if (event.eventType === 'io') {
        const ioTime = processIoTime.get(event.pid) || 0;
        processIoTime.set(event.pid, ioTime + duration);
      }
    }

    // Calculate per-process metrics
    for (const process of this.processes) {
      let completionTime = process.arrivalTime;
      
      // Find the last event for this process to determine actual completion time
      for (let i = eventLog.length - 1; i >= 0; i--) {
        if (eventLog[i].pid === process.pid) {
          completionTime = eventLog[i].endTime;
          break;
        }
      }

      const responseTime =
        (processFirstRun.get(process.pid) || process.arrivalTime) - process.arrivalTime;
      const turnaroundTime = completionTime - process.arrivalTime;
      const totalCpuTime = processCpuTime.get(process.pid) || 0;
      const totalIoTime = processIoTime.get(process.pid) || 0;
      const waitingTime = Math.max(0, turnaroundTime - totalCpuTime - totalIoTime);
      const contextSwitches = processContextSwitches.get(process.pid) || 0;

      perProcessMetrics.set(process.pid, {
        pid: process.pid,
        arrivalTime: process.arrivalTime,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
        contextSwitches,
        totalCpuTime
      });
    }

    // Calculate aggregate metrics
    const metricsArray = Array.from(perProcessMetrics.values());
    const avgTurnaroundTime =
      metricsArray.reduce((sum, m) => sum + m.turnaroundTime, 0) / metricsArray.length;
    const avgWaitingTime =
      metricsArray.reduce((sum, m) => sum + m.waitingTime, 0) / metricsArray.length;
    const avgResponseTime =
      metricsArray.reduce((sum, m) => sum + m.responseTime, 0) / metricsArray.length;
    const turnaroundTimes = metricsArray.map((m) => m.turnaroundTime);
    const cpuBusyTime = eventLog
      .filter((e) => e.eventType === 'run')
      .reduce((sum, e) => sum + (e.endTime - e.startTime), 0);
    const cpuUtilization = maxTime > 0 ? (cpuBusyTime / maxTime) * 100 : 0;

    return {
      perProcessMetrics,
      aggregateMetrics: {
        avgTurnaroundTime,
        avgWaitingTime,
        avgResponseTime,
        minTurnaroundTime: Math.min(...turnaroundTimes),
        maxTurnaroundTime: Math.max(...turnaroundTimes),
        cpuUtilization,
        throughput: metricsArray.length / maxTime,
        totalContextSwitches: Array.from(processContextSwitches.values()).reduce((a, b) => a + b, 0)
      },
      maxTime
    };
  }

  /**
   * Helper: Add a schedule event to the event log
   */
  protected addEvent(
    eventLog: ScheduleEvent[],
    startTime: number,
    endTime: number,
    pid: string,
    eventType: ScheduleEvent['eventType']
  ): void {
    eventLog.push({
      startTime,
      endTime,
      pid,
      eventType
    });
  }

  /**
   * Helper: Find a process by PID
   */
  protected findProcess(pid: string): IProcess | undefined {
    return this.processes.find((p) => p.pid === pid);
  }

  /**
   * Helper: Get all processes that have arrived by a given time
   */
  protected getArrivedProcesses(
    processes: InternalProcess[],
    currentTime: number
  ): InternalProcess[] {
    return processes.filter((p) => p.arrivalTime <= currentTime && p.remainingBurst > 0);
  }

  /**
   * Helper: Compare priorities (respecting priority direction)
   */
  protected comparePriorities(p1Priority: number, p2Priority: number): number {
    const direction = this.options.priorityDirection || 'low_is_high';
    if (direction === 'low_is_high') {
      return p1Priority - p2Priority;
    } else {
      return p2Priority - p1Priority;
    }
  }

  /**
   * Helper: Calculate the effective arrival time of a process
   * considering its dependencies (must wait for dependencies to complete)
   */
  protected getEffectiveArrivalTime(process: InternalProcess, completedProcesses: InternalProcess[]): number {
    let arrivalTime = process.arrivalTime;
    if (process.dependencies && process.dependencies.length > 0) {
      for (const depPid of process.dependencies) {
        const depProcess = completedProcesses.find(p => p.pid === depPid);
        if (depProcess && depProcess.completionTime !== undefined) {
          arrivalTime = Math.max(arrivalTime, depProcess.completionTime);
        } else {
          // If a dependency hasn't completed, effective arrival time is infinity
          return Infinity;
        }
      }
    }
    return arrivalTime;
  }
}
