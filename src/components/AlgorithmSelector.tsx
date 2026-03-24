
import { useSimulationStore } from '@hooks/useSimulationStore';
import { AlgorithmType } from '@models/types';
import { ALGORITHM_DEFINITIONS } from '@utils/constants';
import { getAvailableAlgorithms } from '@algorithms/index';

export default function AlgorithmSelector() {
  const { selectedAlgorithms, toggleAlgorithm, options, setOptions } = useSimulationStore();
  const allAlgos = getAvailableAlgorithms();

  const nonPreemptive = allAlgos.filter((a) => !ALGORITHM_DEFINITIONS[a].isPreemptive);
  const preemptive = allAlgos.filter((a) => ALGORITHM_DEFINITIONS[a].isPreemptive);

  const needsQuantum = selectedAlgorithms.some(
    (a) => ALGORITHM_DEFINITIONS[a].requiresTimeQuantum
  );
  const needsPriority = selectedAlgorithms.some(
    (a) => ALGORITHM_DEFINITIONS[a].requiresPriority
  );

  const renderAlgoCard = (algo: AlgorithmType) => {
    const def = ALGORITHM_DEFINITIONS[algo];
    const isSelected = selectedAlgorithms.includes(algo);

    return (
      <button
        key={algo}
        onClick={() => toggleAlgorithm(algo)}
        className={`text-left p-3 rounded-xl border transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900 ${
          isSelected
            ? 'bg-indigo-500/15 border-indigo-500/40 shadow-lg shadow-indigo-500/10'
            : 'bg-transparent border-white/5 hover:border-white/10 hover:bg-white/[0.03]'
        }`}
        aria-pressed={isSelected}
        aria-label={`${def.displayName} (${def.isPreemptive ? 'Preemptive' : 'Non-Preemptive'})`}
      >
        <div className="flex items-center justify-between mb-1" aria-hidden="true">
          <span className={`text-sm font-semibold ${isSelected ? 'text-indigo-300' : 'text-slate-300'}`}>
            {algo}
          </span>
          <span className={`tag ${def.isPreemptive ? 'tag-preemptive' : 'tag-non-preemptive'}`}>
            {def.isPreemptive ? 'P' : 'NP'}
          </span>
        </div>
        <p className="text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }} aria-hidden="true">
          {def.displayName}
        </p>
      </button>
    );
  };

  return (
    <div className="glass p-5 animate-fade-in" role="region" aria-label="Algorithm Selection">
      <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
        <span className="text-lg" aria-hidden="true">⚙️</span> Select Algorithms
        <span className="tag tag-non-preemptive" aria-label={`${selectedAlgorithms.length} selected`}>
          {selectedAlgorithms.length}
        </span>
      </h3>

      {/* Non-preemptive */}
      <h4 className="label mt-2 mb-2" id="non-preemptive-label">Non-Preemptive</h4>
      <div 
        className="grid grid-cols-2 lg:grid-cols-3 gap-2 stagger-children"
        role="group"
        aria-labelledby="non-preemptive-label"
      >
        {nonPreemptive.map(renderAlgoCard)}
      </div>

      {/* Preemptive */}
      <h4 className="label mt-4 mb-2" id="preemptive-label">Preemptive</h4>
      <div 
        className="grid grid-cols-2 lg:grid-cols-3 gap-2 stagger-children"
        role="group"
        aria-labelledby="preemptive-label"
      >
        {preemptive.map(renderAlgoCard)}
      </div>

      {/* Options Panel */}
      <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
        <p className="label mb-3">Options</p>
        <div className="grid grid-cols-2 gap-3">
          {needsQuantum && (
            <div>
              <label className="label">Time Quantum</label>
              <input
                type="number"
                min={1}
                value={options.timeQuantum ?? 4}
                onChange={(e) => setOptions({ timeQuantum: parseInt(e.target.value) || 4 })}
                className="input-field"
              />
            </div>
          )}
          <div>
            <label className="label">Context Switch</label>
            <input
              type="number"
              min={0}
              step="0.1"
              value={options.contextSwitchTime ?? 0}
              onChange={(e) => setOptions({ contextSwitchTime: parseFloat(e.target.value) || 0 })}
              className="input-field"
            />
          </div>
          {needsPriority && (
            <div>
              <label className="label">Priority Direction</label>
              <select
                className="input-field"
                value={options.priorityDirection ?? 'low_is_high'}
                onChange={(e) =>
                  setOptions({ priorityDirection: e.target.value as 'low_is_high' | 'high_is_high' })
                }
              >
                <option value="low_is_high">Lower = Higher</option>
                <option value="high_is_high">Higher = Higher</option>
              </select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
