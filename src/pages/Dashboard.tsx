import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSimulationStore } from '@hooks/useSimulationStore';
import ProcessForm from '@components/ProcessForm';
import ProcessTable from '@components/ProcessTable';
import AlgorithmSelector from '@components/AlgorithmSelector';
import CsvImport from '@components/CsvImport';
import CompareGrid from '@components/CompareGrid';
import AlgorithmGuide from '@components/AlgorithmGuide';

export default function Dashboard() {
  const {
    processes,
    selectedAlgorithms,
    results,
    isRunning,
    error,
    runSimulation,
    clearProcesses,
    clearResults
  } = useSimulationStore();
  const navigate = useNavigate();
  const [showGuide, setShowGuide] = useState(false);

  const handleRunSimulation = () => {
    runSimulation();
    // If only one algorithm selected, navigate to simulation detail page
    if (selectedAlgorithms.length === 1) {
      setTimeout(() => navigate('/simulation'), 100);
    }
  };

  return (
    <div className="animate-fade-in relative z-0">
      {/* Hero Section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            <span className="gradient-text">Schedule. Visualize. Compare.</span>
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Configure processes and algorithms, then run simulations to see Gantt charts, metrics, and queue states.
          </p>
        </div>
        <button 
          onClick={() => setShowGuide(true)}
          className="btn-secondary text-xs flex items-center gap-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          aria-label="Open Algorithm Guide"
        >
          <span aria-hidden="true">📖</span> Algorithm Guide
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Process Input */}
        <div className="lg:col-span-1 space-y-4">
          <ProcessForm />
          <CsvImport />
          <ProcessTable />
        </div>

        {/* Right Column: Algorithm Selection + Actions */}
        <div className="lg:col-span-2 space-y-4">
          <AlgorithmSelector />

          {/* Action Bar */}
          <div className="glass p-5 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handleRunSimulation}
                disabled={processes.length === 0 || isRunning}
                className="btn-primary text-base px-8 py-3"
              >
                {isRunning ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⏳</span> Running...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">▶ Run Simulation</span>
                )}
              </button>
              {processes.length > 0 && (
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {processes.length} process{processes.length !== 1 ? 'es' : ''} •{' '}
                  {selectedAlgorithms.length} algorithm{selectedAlgorithms.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {results.length > 0 && (
                <button onClick={clearResults} className="btn-secondary text-xs">
                  Clear Results
                </button>
              )}
              {processes.length > 0 && (
                <button onClick={clearProcesses} className="btn-danger text-xs">
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="glass p-4 border-l-4 animate-fade-in"
              style={{ borderLeftColor: 'var(--danger)', background: 'rgba(239, 68, 68, 0.05)' }}>
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Comparison Results (when multiple algorithms) */}
          {results.length > 1 && (
            <CompareGrid results={results} processes={processes} />
          )}

          {/* Single Result Preview */}
          {results.length === 1 && (
            <div className="glass p-5 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white">
                  ✅ Simulation Complete — {results[0].algorithmType}
                </h3>
                <button
                  onClick={() => navigate('/simulation')}
                  className="btn-secondary text-xs"
                >
                  View Details →
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div className="glass-sm metric-card">
                  <div className="metric-value text-sm gradient-text">
                    {results[0].aggregateMetrics.avgTurnaroundTime.toFixed(2)}
                  </div>
                  <div className="metric-label">Avg TAT</div>
                </div>
                <div className="glass-sm metric-card">
                  <div className="metric-value text-sm" style={{ color: '#06b6d4' }}>
                    {results[0].aggregateMetrics.avgWaitingTime.toFixed(2)}
                  </div>
                  <div className="metric-label">Avg WT</div>
                </div>
                <div className="glass-sm metric-card">
                  <div className="metric-value text-sm" style={{ color: '#f59e0b' }}>
                    {results[0].aggregateMetrics.avgResponseTime.toFixed(2)}
                  </div>
                  <div className="metric-label">Avg RT</div>
                </div>
                <div className="glass-sm metric-card">
                  <div className="metric-value text-sm" style={{ color: '#10b981' }}>
                    {results[0].aggregateMetrics.cpuUtilization.toFixed(1)}%
                  </div>
                  <div className="metric-label">CPU Util</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Guide Modal */}
      {showGuide && <AlgorithmGuide onClose={() => setShowGuide(false)} />}
    </div>
  );
}
