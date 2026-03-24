/**
 * SimulationResult class representing the output of a scheduling simulation
 */

import {
  SimulationResult,
  ProcessMetrics,
  AggregateMetrics,
  ScheduleEvent,
  AlgorithmOptions
} from './types';

export class SimulationResultModel implements SimulationResult {
  algorithmName: string;
  eventLog: ScheduleEvent[];
  perProcessMetrics: Map<string, ProcessMetrics>;
  aggregateMetrics: AggregateMetrics;
  maxTime: number;
  processCount: number;
  simulationOptions: AlgorithmOptions;

  constructor(data: Partial<SimulationResult>) {
    this.algorithmName = data.algorithmName || 'Unknown';
    this.eventLog = data.eventLog || [];
    this.perProcessMetrics = data.perProcessMetrics || new Map();
    this.aggregateMetrics = data.aggregateMetrics || {
      avgTurnaroundTime: 0,
      avgWaitingTime: 0,
      avgResponseTime: 0,
      minTurnaroundTime: 0,
      maxTurnaroundTime: 0,
      cpuUtilization: 0,
      throughput: 0,
      totalContextSwitches: 0
    };
    this.maxTime = data.maxTime || 0;
    this.processCount = data.processCount || 0;
    this.simulationOptions = data.simulationOptions || {};
  }

  /**
   * Get metrics for a specific process
   */
  getProcessMetrics(pid: string): ProcessMetrics | undefined {
    return this.perProcessMetrics.get(pid);
  }

  /**
   * Get all process metrics as sorted array
   */
  getAllProcessMetrics(sortBy: keyof ProcessMetrics = 'pid'): ProcessMetrics[] {
    const metrics = Array.from(this.perProcessMetrics.values());
    return metrics.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return aVal.localeCompare(bVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return aVal - bVal;
      }
      return 0;
    });
  }

  /**
   * Get events for a specific process
   */
  getProcessEvents(pid: string): ScheduleEvent[] {
    return this.eventLog.filter((e) => e.pid === pid);
  }

  /**
   * Get events in a time range
   */
  getEventsInRange(startTime: number, endTime: number): ScheduleEvent[] {
    return this.eventLog.filter((e) => e.startTime >= startTime && e.endTime <= endTime);
  }

  /**
   * Check if result is valid (has events and metrics)
   */
  isValid(): boolean {
    return (
      this.eventLog.length > 0 &&
      this.perProcessMetrics.size > 0 &&
      this.aggregateMetrics.avgTurnaroundTime >= 0
    );
  }

  /**
   * Convert to plain object for serialization
   */
  toJSON(): any {
    return {
      algorithmName: this.algorithmName,
      eventLog: this.eventLog,
      perProcessMetrics: Object.fromEntries(this.perProcessMetrics),
      aggregateMetrics: this.aggregateMetrics,
      maxTime: this.maxTime,
      processCount: this.processCount,
      simulationOptions: this.simulationOptions
    };
  }

  /**
   * Create from JSON object (reverse of toJSON)
   */
  static fromJSON(data: any): SimulationResultModel {
    const result = new SimulationResultModel({
      ...data,
      perProcessMetrics: new Map(Object.entries(data.perProcessMetrics || {}))
    });
    return result;
  }
}
