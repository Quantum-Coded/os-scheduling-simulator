/**
 * Zustand store for simulation state management
 */

import { create } from 'zustand';
import {
  IProcess,
  AlgorithmType,
  AlgorithmOptions,
  ScheduleEvent,
  ProcessMetrics,
  AggregateMetrics
} from '@models/types';
import { createAlgorithm } from '@algorithms/index';
import { SchedulingAlgorithm } from '@algorithms/base';
import { COLOR_PALETTE, DEFAULT_OPTIONS } from '@utils/constants';

export interface SimulationResultData {
  algorithmName: string;
  algorithmType: AlgorithmType;
  eventLog: ScheduleEvent[];
  perProcessMetrics: Map<string, ProcessMetrics>;
  aggregateMetrics: AggregateMetrics;
  maxTime: number;
}

interface SimulationState {
  // Process data
  processes: IProcess[];
  // Algorithm selection
  selectedAlgorithms: AlgorithmType[];
  // Options
  options: AlgorithmOptions;
  // Results
  results: SimulationResultData[];
  activeResultIndex: number;
  // UI state
  isRunning: boolean;
  error: string | null;

  // Process actions
  addProcess: (process: Omit<IProcess, 'color'>) => void;
  updateProcess: (pid: string, data: Partial<IProcess>) => void;
  removeProcess: (pid: string) => void;
  setProcesses: (processes: IProcess[]) => void;
  clearProcesses: () => void;
  generateRandomProcesses: (count: number) => void;

  // Algorithm actions
  toggleAlgorithm: (algo: AlgorithmType) => void;
  setSelectedAlgorithms: (algos: AlgorithmType[]) => void;

  // Option actions
  setOptions: (options: Partial<AlgorithmOptions>) => void;

  // Simulation actions
  runSimulation: () => void;
  clearResults: () => void;
  setActiveResultIndex: (index: number) => void;

  // Playback state
  isPlaying: boolean;
  playbackTime: number;
  playbackSpeed: number;

  // Playback actions
  togglePlay: () => void;
  setPlaybackTime: (time: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  resetPlayback: () => void;

  // Restore action
  loadSimulation: (savedData: any) => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  processes: [],
  selectedAlgorithms: ['FCFS'],
  options: { ...DEFAULT_OPTIONS },
  results: [],
  activeResultIndex: 0,
  isRunning: false,
  error: null,
  
  // Playback defaults
  isPlaying: false,
  playbackTime: 0,
  playbackSpeed: 1,

  addProcess: (process) => {
    const state = get();
    const colorIndex = state.processes.length % COLOR_PALETTE.length;
    set({
      processes: [
        ...state.processes,
        { ...process, color: COLOR_PALETTE[colorIndex] }
      ]
    });
  },

  updateProcess: (pid, data) => {
    set({
      processes: get().processes.map((p) =>
        p.pid === pid ? { ...p, ...data } : p
      )
    });
  },

  removeProcess: (pid) => {
    set({
      processes: get().processes.filter((p) => p.pid !== pid)
    });
  },

  setProcesses: (processes) => {
    const colored = processes.map((p, i) => ({
      ...p,
      color: p.color || COLOR_PALETTE[i % COLOR_PALETTE.length]
    }));
    set({ processes: colored });
  },

  clearProcesses: () => set({ processes: [], results: [], error: null }),

  generateRandomProcesses: (count) => {
    const processes: IProcess[] = [];
    for (let i = 0; i < count; i++) {
      processes.push({
        pid: `P${i + 1}`,
        arrivalTime: Math.floor(Math.random() * 10),
        burstTime: Math.floor(Math.random() * 10) + 1,
        priority: Math.floor(Math.random() * 5),
        color: COLOR_PALETTE[i % COLOR_PALETTE.length]
      });
    }
    set({ processes });
  },

  toggleAlgorithm: (algo) => {
    const state = get();
    const exists = state.selectedAlgorithms.includes(algo);
    if (exists) {
      if (state.selectedAlgorithms.length > 1) {
        set({
          selectedAlgorithms: state.selectedAlgorithms.filter((a) => a !== algo)
        });
      }
    } else {
      set({
        selectedAlgorithms: [...state.selectedAlgorithms, algo]
      });
    }
  },

  setSelectedAlgorithms: (algos) => set({ selectedAlgorithms: algos }),

  setOptions: (newOptions) => {
    set({ options: { ...get().options, ...newOptions } });
  },

  runSimulation: () => {
    const { processes, selectedAlgorithms, options } = get();
    if (processes.length === 0) {
      set({ error: 'Please add at least one process before running.' });
      return;
    }
    set({ isRunning: true, error: null });

    try {
      const results: SimulationResultData[] = selectedAlgorithms.map((algoType) => {
        const algo: SchedulingAlgorithm = createAlgorithm(algoType, processes, options);
        const eventLog = algo.simulate();

        // Use the base class calculateMetrics
        const metricsData = (algo as any).calculateMetrics(eventLog);

        return {
          algorithmName: algo.getName(),
          algorithmType: algoType,
          eventLog,
          perProcessMetrics: metricsData.perProcessMetrics,
          aggregateMetrics: metricsData.aggregateMetrics,
          maxTime: metricsData.maxTime
        };
      });

      set({ results, isRunning: false, activeResultIndex: 0 });
    } catch (err: any) {
      set({ error: err.message || 'Simulation failed.', isRunning: false });
    }
  },

  clearResults: () => set({ results: [], activeResultIndex: 0, error: null, isPlaying: false, playbackTime: 0 }),

  setActiveResultIndex: (index) => set({ activeResultIndex: index, isPlaying: false, playbackTime: 0 }),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  
  setPlaybackTime: (time) => set({ playbackTime: time }),
  
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  
  resetPlayback: () => set({ isPlaying: false, playbackTime: 0 }),
  
  loadSimulation: (savedData) => {
    // Expected to be called with a SavedSimulation object from localStorage
    set({
      processes: savedData.processes,
      selectedAlgorithms: savedData.selectedAlgorithms,
      options: savedData.options,
      results: savedData.results.map((r: any) => ({
        ...r,
        // Reconstruct Maps from serialized objects
        perProcessMetrics: new Map(Object.entries(r.perProcessMetrics))
      })),
      activeResultIndex: 0,
      isRunning: false,
      error: null,
      isPlaying: false,
      playbackTime: 0
    });
  }
}));
