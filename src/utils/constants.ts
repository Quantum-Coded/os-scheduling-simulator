/**
 * Global constants used throughout the application
 */

export const ALGORITHM_DEFINITIONS = {
  FCFS: {
    name: 'FCFS',
    displayName: 'First Come First Served',
    description: 'Processes are scheduled in the order they arrive. Non-preemptive.',
    isPreemptive: false,
    requiresPriority: false,
    requiresTimeQuantum: false
  },
  SJF: {
    name: 'SJF',
    displayName: 'Shortest Job First',
    description:
      'Among arrived processes, select the one with shortest burst time. Non-preemptive.',
    isPreemptive: false,
    requiresPriority: false,
    requiresTimeQuantum: false
  },
  LJF: {
    name: 'LJF',
    displayName: 'Longest Job First',
    description: 'Among arrived processes, select the one with longest burst time. Non-preemptive.',
    isPreemptive: false,
    requiresPriority: false,
    requiresTimeQuantum: false
  },
  Priority: {
    name: 'Priority',
    displayName: 'Priority (Non-Preemptive)',
    description: 'Highest priority process runs first. Non-preemptive.',
    isPreemptive: false,
    requiresPriority: true,
    requiresTimeQuantum: false
  },
  RR: {
    name: 'RR',
    displayName: 'Round Robin',
    description: 'Each process gets a fixed time quantum. Preemptive.',
    isPreemptive: true,
    requiresPriority: false,
    requiresTimeQuantum: true
  },
  SRTF: {
    name: 'SRTF',
    displayName: 'Shortest Remaining Time First',
    description: 'Always run process with shortest remaining burst time. Preemptive.',
    isPreemptive: true,
    requiresPriority: false,
    requiresTimeQuantum: false
  },
  LRJF: {
    name: 'LRJF',
    displayName: 'Longest Remaining Job First',
    description: 'Always run process with longest remaining burst time. Preemptive.',
    isPreemptive: true,
    requiresPriority: false,
    requiresTimeQuantum: false
  },
  PriorityPreemptive: {
    name: 'PriorityPreemptive',
    displayName: 'Preemptive Priority',
    description: 'Higher priority process preempts lower priority. Preemptive.',
    isPreemptive: true,
    requiresPriority: true,
    requiresTimeQuantum: false
  },
  HRRN: {
    name: 'HRRN',
    displayName: 'Highest Response Ratio Next',
    description:
      'Select process with highest response ratio: (waiting + burst) / burst. Non-preemptive.',
    isPreemptive: false,
    requiresPriority: false,
    requiresTimeQuantum: false
  },
  MLQ: {
    name: 'MLQ',
    displayName: 'Multilevel Queue',
    description: 'Multiple queues with fixed priority levels. Non-preemptive within queue.',
    isPreemptive: false,
    requiresPriority: true,
    requiresTimeQuantum: false
  },
  MLFQ: {
    name: 'MLFQ',
    displayName: 'Multilevel Feedback Queue',
    description: 'Multiple queues with dynamic priority and queue movement. Preemptive.',
    isPreemptive: true,
    requiresPriority: false,
    requiresTimeQuantum: true
  }
} as const;

// Default configuration
export const DEFAULT_OPTIONS = {
  timeQuantum: 4,
  contextSwitchTime: 0,
  priorityDirection: 'low_is_high' as const,
  includeContextSwitchInCpuTime: false,
  preemptionEnabled: true,
  ioHandlingMode: 'blocking' as const
};

// Color palette for processes
export const COLOR_PALETTE = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Blue
  '#FFA07A', // Light Salmon
  '#98D8C8', // Mint
  '#F7DC6F', // Yellow
  '#BB8FCE', // Purple
  '#85C1E2', // Light Blue
  '#F8B739', // Orange
  '#52C5A7' // Green
];

// Timing constants
export const ANIMATION_FRAME_RATE = 60; // FPS
export const MILLISECONDS_PER_FRAME = 1000 / ANIMATION_FRAME_RATE;

// UI constants
export const MIN_TIME_SCALE = 5; // Minimum pixel width per time unit
export const MAX_TIME_SCALE = 50; // Maximum pixel width per time unit
export const DEFAULT_TIME_SCALE = 15; // Default pixel width per time unit

// Export constants
export const PDF_PAGE_WIDTH = 210; // A4 width in mm
export const PDF_PAGE_HEIGHT = 297; // A4 height in mm
