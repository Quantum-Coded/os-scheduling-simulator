
import { SimulationResultData } from '@hooks/useSimulationStore';
import { IProcess } from '@models/types';
import GanttChart from './GanttChart';

interface CompareGridProps {
  results: SimulationResultData[];
  processes: IProcess[];
}

export default function CompareGrid({ results, processes }: CompareGridProps) {
  if (results.length <= 1) return null;

  // Find best/worst for each metric
  const metrics = results.map((r) => ({
    name: r.algorithmType,
    avgTAT: r.aggregateMetrics.avgTurnaroundTime,
    avgWT: r.aggregateMetrics.avgWaitingTime,
    avgRT: r.aggregateMetrics.avgResponseTime,
    cpuUtil: r.aggregateMetrics.cpuUtilization,
    throughput: r.aggregateMetrics.throughput,
    contextSwitches: r.aggregateMetrics.totalContextSwitches
  }));

  const bestIdx = (key: keyof (typeof metrics)[0], lower = true) => {
    let bestI = 0;
    let bestVal = metrics[0][key] as number;
    metrics.forEach((m, i) => {
      const val = m[key] as number;
      if (lower ? val < bestVal : val > bestVal) {
        bestI = i;
        bestVal = val;
      }
    });
    return bestI;
  };

  const bestTAT = bestIdx('avgTAT', true);
  const bestWT = bestIdx('avgWT', true);
  const bestRT = bestIdx('avgRT', true);
  const bestCPU = bestIdx('cpuUtil', false);

  return (
    <div className="animate-fade-in space-y-6">
      <h3 className="text-base font-semibold text-white flex items-center gap-2">
        <span className="text-lg">📊</span> Algorithm Comparison
        <span className="tag tag-non-preemptive">{results.length} algos</span>
      </h3>

      {/* Comparison Table */}
      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>Avg TAT</th>
                <th>Avg WT</th>
                <th>Avg RT</th>
                <th>CPU Util</th>
                <th>Throughput</th>
                <th>Ctx Sw</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((m, i) => (
                <tr key={m.name}>
                  <td className="font-semibold text-white">{m.name}</td>
                  <td className={i === bestTAT ? 'text-green-400 font-bold' : ''}>
                    {m.avgTAT.toFixed(2)}
                    {i === bestTAT && <span className="ml-1 text-[10px]">🏆</span>}
                  </td>
                  <td className={i === bestWT ? 'text-green-400 font-bold' : ''}>
                    {m.avgWT.toFixed(2)}
                    {i === bestWT && <span className="ml-1 text-[10px]">🏆</span>}
                  </td>
                  <td className={i === bestRT ? 'text-green-400 font-bold' : ''}>
                    {m.avgRT.toFixed(2)}
                    {i === bestRT && <span className="ml-1 text-[10px]">🏆</span>}
                  </td>
                  <td className={i === bestCPU ? 'text-green-400 font-bold' : ''}>
                    {m.cpuUtil.toFixed(1)}%
                    {i === bestCPU && <span className="ml-1 text-[10px]">🏆</span>}
                  </td>
                  <td>{m.throughput.toFixed(3)}</td>
                  <td>{m.contextSwitches}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mini Gantt Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {results.map((r) => (
          <div key={r.algorithmType} className="glass p-4">
            <GanttChart
              eventLog={r.eventLog}
              processes={processes}
              maxTime={r.maxTime}
              algorithmName={r.algorithmType}
              compact
            />
          </div>
        ))}
      </div>
    </div>
  );
}
