/**
 * Export utilities for CSV and JSON downloads
 */

import { ScheduleEvent, ProcessMetrics, AggregateMetrics, IProcess } from '@models/types';

/**
 * Trigger a file download in the browser
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export per-process metrics as CSV
 */
export function exportMetricsCSV(
  perProcessMetrics: Map<string, ProcessMetrics>,
  processes: IProcess[],
  algorithmName: string
): void {
  const header = 'PID,Arrival Time,Burst Time,Completion Time,Turnaround Time,Waiting Time,Response Time,Context Switches\n';
  
  const rows = processes.map((p) => {
    const m = perProcessMetrics.get(p.pid);
    if (!m) return '';
    return `${p.pid},${p.arrivalTime},${p.burstTime},${m.completionTime},${m.turnaroundTime},${m.waitingTime},${m.responseTime},${m.contextSwitches}`;
  }).filter(Boolean).join('\n');

  downloadFile(header + rows, `${algorithmName}_metrics.csv`, 'text/csv');
}

/**
 * Export aggregate metrics as CSV
 */
export function exportAggregateCSV(
  aggregateMetrics: AggregateMetrics,
  algorithmName: string
): void {
  const header = 'Metric,Value\n';
  const rows = [
    `Average Turnaround Time,${aggregateMetrics.avgTurnaroundTime.toFixed(2)}`,
    `Average Waiting Time,${aggregateMetrics.avgWaitingTime.toFixed(2)}`,
    `Average Response Time,${aggregateMetrics.avgResponseTime.toFixed(2)}`,
    `CPU Utilization,${aggregateMetrics.cpuUtilization.toFixed(1)}%`,
    `Throughput,${aggregateMetrics.throughput.toFixed(3)}`,
    `Total Context Switches,${aggregateMetrics.totalContextSwitches}`
  ].join('\n');

  downloadFile(header + rows, `${algorithmName}_aggregate.csv`, 'text/csv');
}

/**
 * Export event log as JSON
 */
export function exportEventLogJSON(
  eventLog: ScheduleEvent[],
  algorithmName: string
): void {
  const json = JSON.stringify(eventLog, null, 2);
  downloadFile(json, `${algorithmName}_events.json`, 'application/json');
}

/**
 * Export full simulation result as JSON
 */
export function exportFullJSON(
  data: {
    algorithmName: string;
    processes: IProcess[];
    eventLog: ScheduleEvent[];
    perProcessMetrics: Map<string, ProcessMetrics>;
    aggregateMetrics: AggregateMetrics;
  }
): void {
  const serializable = {
    algorithmName: data.algorithmName,
    processes: data.processes,
    eventLog: data.eventLog,
    perProcessMetrics: Object.fromEntries(data.perProcessMetrics),
    aggregateMetrics: data.aggregateMetrics
  };
  const json = JSON.stringify(serializable, null, 2);
  downloadFile(json, `${data.algorithmName}_full_result.json`, 'application/json');
}
