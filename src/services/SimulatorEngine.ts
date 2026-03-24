/**
 * Core Simulator Engine
 * Orchestrates algorithm execution and metrics calculation
 */

import {
  IProcess,
  SimulationResult,
  AlgorithmType,
  AlgorithmOptions,
  ScheduleEvent,
  ProcessMetrics,
  AggregateMetrics
} from '@models/types';
import { SimulationResultModel } from '@models/SimulationResult';
import { Process } from '@models/Process';
import { validateProcessList } from '@utils/validators';

/**
 * Main simulation engine that runs scheduling algorithms
 */
export class SimulatorEngine {
  private processes: Process[];
  private algorithm: AlgorithmType;
  private options: AlgorithmOptions;

  constructor(processes: IProcess[], algorithm: AlgorithmType, options: AlgorithmOptions = {}) {
    // Validate inputs
    const validation = validateProcessList(processes);
    if (!validation.valid) {
      throw new Error(`Invalid processes: ${validation.errors.join(', ')}`);
    }

    // Convert to Process instances
    this.processes = processes.map((p) => new Process(p));
    this.algorithm = algorithm;
    this.options = options;
  }

  /**
   * Run the simulation and return complete results
   */
  public simulate(): SimulationResult {
    // This will be implemented once algorithm implementations are created
    // For now, return a placeholder

    const eventLog: ScheduleEvent[] = [];
    const perProcessMetrics = new Map<string, ProcessMetrics>();
    const aggregateMetrics: AggregateMetrics = {
      avgTurnaroundTime: 0,
      avgWaitingTime: 0,
      avgResponseTime: 0,
      minTurnaroundTime: 0,
      maxTurnaroundTime: 0,
      cpuUtilization: 0,
      throughput: 0,
      totalContextSwitches: 0
    };

    const result = new SimulationResultModel({
      algorithmName: this.algorithm,
      eventLog,
      perProcessMetrics,
      aggregateMetrics,
      maxTime: 0,
      processCount: this.processes.length,
      simulationOptions: this.options
    });

    return result;
  }

  /**
   * Get the current algorithm name
   */
  public getAlgorithmName(): string {
    return this.algorithm;
  }

  /**
   * Get process count
   */
  public getProcessCount(): number {
    return this.processes.length;
  }

  /**
   * Validate if algorithm can run with current options
   */
  public validateAlgorithmOptions(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validation logic will be implemented per algorithm
    // This is a placeholder

    return { valid: true, errors };
  }
}
