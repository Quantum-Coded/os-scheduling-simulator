import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSimulationStore } from '@hooks/useSimulationStore';
import GanttChart from '@components/GanttChart';
import MetricsSummary from '@components/MetricsSummary';
import QueueView from '@components/QueueView';
import PlaybackControls from '@components/PlaybackControls';
import ExportButtons from '@components/ExportButtons';
import { saveSimulation, generateId, metricsMapToObject } from '@services/storage';

export default function Simulation() {
  const {
    results,
    processes,
    activeResultIndex,
    setActiveResultIndex,
    playbackTime,
    selectedAlgorithms,
    options
  } = useSimulationStore();
  const navigate = useNavigate();
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
        <p className="text-5xl mb-4">📊</p>
        <h2 className="text-xl font-bold text-white mb-2">No Simulation Results</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
          Go to the Dashboard to configure and run a simulation.
        </p>
        <button onClick={() => navigate('/dashboard')} className="btn-primary">
          ← Go to Dashboard
        </button>
      </div>
    );
  }

  const activeResult = results[activeResultIndex] || results[0];
  
  // If playbackTime > 0, use it; otherwise show all (undefined means "show everything")
  const animationTime = playbackTime > 0 ? playbackTime : undefined;

  const handleSaveSimulation = () => {
    // Convert Map to plain object for local storage
    const serializedResults = results.map(r => ({
      ...r,
      perProcessMetrics: metricsMapToObject(r.perProcessMetrics)
    }));

    saveSimulation({
      id: generateId(),
      name: `Simulation - ${new Date().toLocaleString()}`,
      createdAt: new Date().toISOString(),
      processes,
      selectedAlgorithms,
      options,
      results: serializedResults as any
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header with algorithm tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Simulation Results</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {processes.length} processes • {activeResult.maxTime} time units
          </p>
        </div>

        {/* Algorithm tabs */}
        {results.length > 1 && (
          <div className="flex gap-1">
            {results.map((r, i) => (
              <button
                key={r.algorithmType}
                onClick={() => setActiveResultIndex(i)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  i === activeResultIndex
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-white/5'
                }`}
              >
                {r.algorithmType}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Playback Controls & Save Action */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <PlaybackControls />
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleSaveSimulation}
            className={`px-6 py-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-all ${
              saveSuccess 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-slate-800/80 hover:bg-slate-700 border border-white/10 text-white'
            }`}
            style={{ height: '72px' }}
          >
            {saveSuccess ? (
              <><span>✓</span> Saved!</>
            ) : (
              <><span>💾</span> Save Simulation</>
            )}
          </button>
        </div>
      </div>

      {/* Gantt Chart */}
      <div className="glass p-5">
        <GanttChart
          eventLog={activeResult.eventLog}
          processes={processes}
          maxTime={activeResult.maxTime}
          algorithmName={activeResult.algorithmName}
          currentTime={animationTime}
        />
      </div>

      {/* Metrics + Queue side by side */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
        <div className="md:col-span-2 xl:col-span-2">
          <MetricsSummary
            perProcessMetrics={activeResult.perProcessMetrics}
            aggregateMetrics={activeResult.aggregateMetrics}
            processes={processes}
            algorithmName={activeResult.algorithmType}
          />
        </div>
        <div className="md:col-span-1 xl:col-span-1 space-y-6">
          <QueueView
            eventLog={activeResult.eventLog}
            processes={processes}
            maxTime={activeResult.maxTime}
            currentTime={animationTime}
          />
          <ExportButtons />
        </div>
      </div>

      {/* Back button */}
      <div className="flex justify-center">
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}
