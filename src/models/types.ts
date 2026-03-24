/**
 * Core TypeScript interfaces and types for Scheduler Simulator
 * All data models used throughout the application
 */

/**
 * Represents a single process in the scheduling system
 */
export interface IProcess {
  pid: string; // Unique process identifier
  arrivalTime: number; // When process enters ready queue (CPU time units)
  burstTime: number; // Total CPU burst time (for single burst processes)
  bursts?: BurstSequence[]; // Alternating CPU/IO bursts (optional, more detailed)
  priority: number; // Priority level (lower = higher priority by default)
  ioTime?: number; // Expected I/O time (if applicable)
  color?: string; // Display color (hex)
  dependencies?: string[]; // Array of PIDs that must complete before this process can arrive
  metadata?: {
    name?: string;
    description?: string;
    [key: string]: any;
  };
}

/**
 * Represents a sequence of CPU and I/O bursts
 */
export interface BurstSequence {
  type: 'cpu' | 'io';
  duration: number;
}

/**
 * A single scheduled event in the timeline
 */
export interface ScheduleEvent {
  startTime: number; // When the event starts
  endTime: number; // When the event ends
  pid: string; // Process ID
  eventType: 'run' | 'wait' | 'io' | 'idle' | 'context_switch';
  metadata?: {
    remainingBurst?: number;
    quantum?: number;
    [key: string]: any;
  };
}

/**
 * Per-process metrics calculated after simulation
 */
export interface ProcessMetrics {
  pid: string;
  arrivalTime: number;
  completionTime: number; // When process finishes
  turnaroundTime: number; // CT - AT
  waitingTime: number; // Total time spent waiting
  responseTime: number; // Time to first run from arrival
  contextSwitches: number; // Number of preemptions
  totalCpuTime: number; // Total time actually running
}

/**
 * Aggregate statistics across all processes
 */
export interface AggregateMetrics {
  avgTurnaroundTime: number;
  avgWaitingTime: number;
  avgResponseTime: number;
  minTurnaroundTime: number;
  maxTurnaroundTime: number;
  cpuUtilization: number; // Percentage of time CPU was busy
  throughput: number; // Processes completed per unit time
  totalContextSwitches: number;
}

/**
 * Complete simulation result
 */
export interface SimulationResult {
  algorithmName: string;
  eventLog: ScheduleEvent[]; // Timeline of all events
  perProcessMetrics: Map<string, ProcessMetrics>;
  aggregateMetrics: AggregateMetrics;
  maxTime: number; // Total simulation time
  processCount: number;
  simulationOptions: AlgorithmOptions;
}

/**
 * Configuration options that can vary per algorithm
 */
export interface AlgorithmOptions {
  timeQuantum?: number; // For RR, MLFQ
  contextSwitchTime?: number; // Time to switch context
  priorityDirection?: 'low_is_high' | 'high_is_high';
  includeContextSwitchInCpuTime?: boolean;
  preemptionEnabled?: boolean;
  ioHandlingMode?: 'blocking' | 'non-blocking';
  // MLQ/MLFQ specific
  queueLevels?: number;
  quantumPerLevel?: number[];
  demotionThreshold?: number;
  [key: string]: any;
}

/**
 * Request to run a simulation
 */
export interface SimulationRequest {
  processes: IProcess[];
  algorithm: AlgorithmType;
  options: AlgorithmOptions;
}

/**
 * Supported algorithm types
 */
export type AlgorithmType =
  | 'FCFS' // First Come First Served
  | 'SJF' // Shortest Job First (non-preemptive)
  | 'LJF' // Longest Job First
  | 'Priority' // Priority (non-preemptive)
  | 'RR' // Round Robin
  | 'SRTF' // Shortest Remaining Time First
  | 'LRJF' // Longest Remaining Job First
  | 'PriorityPreemptive' // Priority preemptive
  | 'HRRN' // Highest Response Ratio Next
  | 'MLQ' // Multilevel Queue
  | 'MLFQ'; // Multilevel Feedback Queue

/**
 * Algorithm classification
 */
export interface AlgorithmInfo {
  name: AlgorithmType;
  displayName: string;
  description: string;
  isPreemptive: boolean;
  requiresPriority: boolean;
  requiresTimeQuantum: boolean;
}

/**
 * Queue state at a point in time
 */
export interface QueueState {
  readyQueue: string[]; // PIDs in ready queue
  runningProcess?: string; // PID of running process
  ioQueue: string[]; // PIDs in I/O
  timestamp: number;
}

/**
 * Animation frame for timeline player
 */
export interface TimelineFrame {
  timestamp: number;
  eventLog: ScheduleEvent[];
  queueStates: QueueState;
  metrics: Partial<ProcessMetrics>[];
}

/**
 * Saved simulation metadata
 */
export interface SavedSimulation {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  processCount: number;
  algorithmName: string;
  result: SimulationResult;
}

/**
 * CSV import/export format
 */
export interface ProcessCSVRow {
  pid: string;
  arrivalTime: number | string;
  burstTime: number | string;
  priority?: number | string;
  ioTime?: number | string;
}
