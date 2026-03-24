import { useSimulationStore } from '@hooks/useSimulationStore';
import { exportMetricsCSV, exportAggregateCSV, exportEventLogJSON, exportFullJSON } from '@services/export';

export default function ExportButtons() {
  const { results, activeResultIndex, processes } = useSimulationStore();
  const activeResult = results[activeResultIndex];

  if (!activeResult) return null;

  const handleExportMetricsCSV = () => {
    exportMetricsCSV(activeResult.perProcessMetrics, processes, activeResult.algorithmName);
  };

  const handleExportAggregateCSV = () => {
    exportAggregateCSV(activeResult.aggregateMetrics, activeResult.algorithmName);
  };

  const handleExportEventsJSON = () => {
    exportEventLogJSON(activeResult.eventLog, activeResult.algorithmName);
  };

  const handleExportFullJSON = () => {
    exportFullJSON({
      algorithmName: activeResult.algorithmName,
      processes,
      eventLog: activeResult.eventLog,
      perProcessMetrics: activeResult.perProcessMetrics,
      aggregateMetrics: activeResult.aggregateMetrics
    });
  };

  return (
    <div className="glass p-4 animate-fade-in">
      <h4 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
        <span className="text-lg">📥</span> Export Results
      </h4>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={handleExportMetricsCSV} className="btn-secondary text-xs py-2">
          📊 Metrics CSV
        </button>
        <button onClick={handleExportAggregateCSV} className="btn-secondary text-xs py-2">
          📈 Aggregate CSV
        </button>
        <button onClick={handleExportEventsJSON} className="btn-secondary text-xs py-2">
          📋 Events JSON
        </button>
        <button onClick={handleExportFullJSON} className="btn-secondary text-xs py-2">
          💾 Full Result JSON
        </button>
      </div>
    </div>
  );
}
