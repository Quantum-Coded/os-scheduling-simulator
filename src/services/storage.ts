/**
 * Storage service for saving/restoring simulations to localStorage
 */

import { IProcess, AlgorithmType, AlgorithmOptions, ScheduleEvent, ProcessMetrics, AggregateMetrics } from '@models/types';

export interface SavedSimulationResult {
  algorithmName: string;
  algorithmType: AlgorithmType;
  eventLog: ScheduleEvent[];
  perProcessMetrics: Record<string, ProcessMetrics>; // Serialized from Map
  aggregateMetrics: AggregateMetrics;
  maxTime: number;
}

export interface SavedSimulation {
  id: string;
  name: string;
  createdAt: string;
  processes: IProcess[];
  selectedAlgorithms: AlgorithmType[];
  options: AlgorithmOptions;
  results: SavedSimulationResult[];
}

const STORAGE_KEY = 'scheduler_simulator_saved';

/**
 * Get all saved simulations
 */
export function getSavedSimulations(): SavedSimulation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedSimulation[];
  } catch {
    return [];
  }
}

/**
 * Save a simulation
 */
export function saveSimulation(sim: SavedSimulation): void {
  const existing = getSavedSimulations();
  existing.unshift(sim); // Newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

/**
 * Delete a simulation by ID
 */
export function deleteSimulation(id: string): void {
  const existing = getSavedSimulations();
  const filtered = existing.filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

/**
 * Rename a simulation
 */
export function renameSimulation(id: string, newName: string): void {
  const existing = getSavedSimulations();
  const sim = existing.find((s) => s.id === id);
  if (sim) {
    sim.name = newName;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  }
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * Convert a Map<string, ProcessMetrics> to a plain object for JSON serialization
 */
export function metricsMapToObject(map: Map<string, ProcessMetrics>): Record<string, ProcessMetrics> {
  const obj: Record<string, ProcessMetrics> = {};
  map.forEach((value, key) => { obj[key] = value; });
  return obj;
}

/**
 * Convert a plain object back to Map<string, ProcessMetrics>
 */
export function objectToMetricsMap(obj: Record<string, ProcessMetrics>): Map<string, ProcessMetrics> {
  return new Map(Object.entries(obj));
}
