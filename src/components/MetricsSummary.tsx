import { useMemo } from 'react';
import { ProcessMetrics, AggregateMetrics, IProcess } from '@models/types';

interface MetricsSummaryProps {
  perProcessMetrics: Map<string, ProcessMetrics>;
  aggregateMetrics: AggregateMetrics;
  processes: IProcess[];
  algorithmName?: string;
}

export default function MetricsSummary({
  perProcessMetrics,
  aggregateMetrics,
  processes,
  algorithmName
}: MetricsSummaryProps) {
  const metricsArray = useMemo(() => {
    return Array.from(perProcessMetrics.values()).sort((a, b) =>
      a.pid.localeCompare(b.pid, undefined, { numeric: true })
    );
  }, [perProcessMetrics]);

  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    processes.forEach((p) => {
      if (p.color) map[p.pid] = p.color;
    });
    return map;
  }, [processes]);

  return (
    <div className="animate-fade-in">
      {/* Aggregate Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 stagger-children">
        <div className="glass-sm metric-card">
          <div className="metric-value gradient-text">
            {aggregateMetrics.avgTurnaroundTime.toFixed(2)}
          </div>
          <div className="metric-label">Avg Turnaround</div>
        </div>
        <div className="glass-sm metric-card">
          <div className="metric-value" style={{ color: '#06b6d4' }}>
            {aggregateMetrics.avgWaitingTime.toFixed(2)}
          </div>
          <div className="metric-label">Avg Waiting</div>
        </div>
        <div className="glass-sm metric-card">
          <div className="metric-value" style={{ color: '#f59e0b' }}>
            {aggregateMetrics.avgResponseTime.toFixed(2)}
          </div>
          <div className="metric-label">Avg Response</div>
        </div>
        <div className="glass-sm metric-card">
          <div className="metric-value" style={{ color: '#10b981' }}>
            {aggregateMetrics.cpuUtilization.toFixed(1)}%
          </div>
          <div className="metric-label">CPU Utilization</div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="glass-sm metric-card">
          <div className="metric-value text-sm text-slate-300">
            {aggregateMetrics.throughput.toFixed(3)}
          </div>
          <div className="metric-label">Throughput</div>
        </div>
        <div className="glass-sm metric-card">
          <div className="metric-value text-sm text-slate-300">
            {aggregateMetrics.totalContextSwitches}
          </div>
          <div className="metric-label">Context Switches</div>
        </div>
        <div className="glass-sm metric-card">
          <div className="metric-value text-sm text-slate-300">{metricsArray.length}</div>
          <div className="metric-label">Processes</div>
        </div>
      </div>

      {/* Per-process Table */}
      <div className="glass overflow-hidden">
        <div className="px-4 py-2 border-b flex items-center gap-2" style={{ borderColor: 'var(--border-color)' }}>
          <h4 className="text-xs font-semibold text-white">Per-Process Metrics</h4>
          {algorithmName && (
            <span className="tag tag-non-preemptive">{algorithmName}</span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>PID</th>
                <th>AT</th>
                <th>BT</th>
                <th>CT</th>
                <th>TAT</th>
                <th>WT</th>
                <th>RT</th>
                <th>CS</th>
              </tr>
            </thead>
            <tbody>
              {metricsArray.map((m) => {
                const proc = processes.find((p) => p.pid === m.pid);
                return (
                  <tr key={m.pid}>
                    <td>
                      <div className="flex items-center">
                        <span className="process-dot" style={{ backgroundColor: colorMap[m.pid] }} />
                        <span className="font-semibold text-white">{m.pid}</span>
                      </div>
                    </td>
                    <td>{m.arrivalTime}</td>
                    <td>{proc?.burstTime ?? m.totalCpuTime}</td>
                    <td className="text-white font-medium">{m.completionTime}</td>
                    <td>{m.turnaroundTime}</td>
                    <td>{m.waitingTime}</td>
                    <td>{m.responseTime}</td>
                    <td>{m.contextSwitches}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t" style={{ borderColor: 'var(--border-color)' }}>
                <td colSpan={4} className="font-semibold text-white text-right">Averages →</td>
                <td className="font-semibold" style={{ color: '#a5b4fc' }}>
                  {aggregateMetrics.avgTurnaroundTime.toFixed(2)}
                </td>
                <td className="font-semibold" style={{ color: '#67e8f9' }}>
                  {aggregateMetrics.avgWaitingTime.toFixed(2)}
                </td>
                <td className="font-semibold" style={{ color: '#fbbf24' }}>
                  {aggregateMetrics.avgResponseTime.toFixed(2)}
                </td>
                <td className="font-semibold">{aggregateMetrics.totalContextSwitches}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
