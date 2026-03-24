import { useState } from 'react';
import { useSimulationStore } from '@hooks/useSimulationStore';

export default function ProcessForm() {
  const { addProcess, processes, generateRandomProcesses } = useSimulationStore();
  const [form, setForm] = useState({
    pid: `P${processes.length + 1}`,
    arrivalTime: '',
    burstTime: '',
    priority: '0',
    advancedBursts: '',
    dependencies: [] as string[]
  });
  const [showRandom, setShowRandom] = useState(false);
  const [randomCount, setRandomCount] = useState(5);

  const toggleDependency = (depPid: string) => {
    setForm(prev => {
      const deps = prev.dependencies.includes(depPid)
        ? prev.dependencies.filter(id => id !== depPid)
        : [...prev.dependencies, depPid];
      return { ...prev, dependencies: deps };
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pid = form.pid.trim() || `P${processes.length + 1}`;
    const arrivalTime = parseFloat(form.arrivalTime);
    let burstTime = parseFloat(form.burstTime);
    const priority = parseInt(form.priority) || 0;

    let parsedBursts: import('@models/types').BurstSequence[] | undefined;
    let ioTime = 0;

    // Parse advanced bursts if provided
    if (form.advancedBursts.trim()) {
      try {
        const parts = form.advancedBursts.split(',').map(s => s.trim());
        parsedBursts = parts.map(part => {
          const match = part.match(/^(cpu|io)\s+(\d+)$/i);
          if (!match) throw new Error("Invalid burst format");
          return {
            type: match[1].toLowerCase() as 'cpu' | 'io',
            duration: parseInt(match[2])
          };
        });
        
        // Compute total CPU burstTime for backwards compatibility
        burstTime = parsedBursts.filter(b => b.type === 'cpu').reduce((sum, b) => sum + b.duration, 0);
        ioTime = parsedBursts.filter(b => b.type === 'io').reduce((sum, b) => sum + b.duration, 0);
      } catch (err) {
        alert("Invalid Advanced Bursts format. Use 'CPU 5, IO 2, CPU 3'");
        return;
      }
    }

    if (!pid || isNaN(arrivalTime) || isNaN(burstTime) || burstTime <= 0) return;
    if (processes.some((p) => p.pid === pid)) return;

    addProcess({ 
      pid, 
      arrivalTime, 
      burstTime, 
      priority,
      ioTime: ioTime > 0 ? ioTime : undefined,
      bursts: parsedBursts,
      dependencies: form.dependencies
    });
    setForm({
      pid: `P${processes.length + 2}`,
      arrivalTime: '',
      burstTime: '',
      priority: '0',
      advancedBursts: '',
      dependencies: []
    });
  };

  const handleGenerateRandom = () => {
    generateRandomProcesses(randomCount);
    setShowRandom(false);
    setForm({ pid: `P${randomCount + 1}`, arrivalTime: '', burstTime: '', priority: '0', advancedBursts: '', dependencies: [] });
  };

  return (
    <div className="glass p-5 animate-fade-in" role="region" aria-label="Add Process Form">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">➕</span> Add Process
        </h3>
        <button
          type="button"
          onClick={() => setShowRandom(!showRandom)}
          className="btn-secondary text-xs focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          aria-expanded={showRandom}
          aria-controls="random-generator-panel"
        >
          🎲 Random
        </button>
      </div>

      {/* Random generator panel */}
      {showRandom && (
        <div id="random-generator-panel" className="glass-sm p-3 mb-4 flex items-center gap-3 animate-fade-in" role="group" aria-label="Random Process Generator">
          <label htmlFor="random-count" className="label mb-0 whitespace-nowrap">Count:</label>
          <input
            id="random-count"
            type="number"
            min={1}
            max={20}
            value={randomCount}
            onChange={(e) => setRandomCount(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
            className="input-field w-20 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            aria-label="Number of random processes to generate"
          />
          <button onClick={handleGenerateRandom} className="btn-primary text-xs whitespace-nowrap focus:ring-2 focus:ring-indigo-400 focus:outline-none">
            Generate
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3" aria-label="Process Details Form">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pid-input" className="label">Process ID</label>
            <input
              id="pid-input"
              name="pid"
              value={form.pid}
              onChange={handleChange}
              placeholder="P1"
              className="input-field focus:ring-2 focus:ring-indigo-400 focus:outline-none"
              required
              aria-required="true"
            />
          </div>
          <div>
            <label htmlFor="arrival-input" className="label">Arrival Time</label>
            <input
              id="arrival-input"
              name="arrivalTime"
              type="number"
              min={0}
              step="any"
              value={form.arrivalTime}
              onChange={handleChange}
              placeholder="0"
              className="input-field focus:ring-2 focus:ring-indigo-400 focus:outline-none"
              required
              aria-required="true"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="burst-input" className="label">Burst Time (Total CPU)</label>
            <input
              id="burst-input"
              name="burstTime"
              type="number"
              min={1}
              step="any"
              value={form.burstTime}
              onChange={handleChange}
              placeholder="5"
              className="input-field focus:ring-2 focus:ring-indigo-400 focus:outline-none"
              disabled={!!form.advancedBursts.trim()}
              required={!form.advancedBursts.trim()}
              aria-disabled={!!form.advancedBursts.trim()}
            />
          </div>
          <div>
            <label htmlFor="priority-input" className="label">Priority</label>
            <input
              id="priority-input"
              name="priority"
              type="number"
              min={0}
              value={form.priority}
              onChange={handleChange}
              placeholder="0"
              className="input-field focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="advanced-bursts-input" className="label text-xs mb-1.5 flex justify-between">
            <span>Advanced Bursts (Optional)</span>
            <span className="text-slate-500 font-normal">Overrides Burst Time</span>
          </label>
          <input
            id="advanced-bursts-input"
            name="advancedBursts"
            value={form.advancedBursts}
            onChange={handleChange}
            placeholder="e.g. CPU 5, IO 2, CPU 3"
            className="input-field font-mono text-xs focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            aria-describedby="advanced-bursts-help"
          />
          <span id="advanced-bursts-help" className="sr-only">Input an alternating sequence of CPU and IO bursts</span>
        </div>

        {/* Dependencies Selector */}
        {processes.length > 0 && (
          <div role="group" aria-labelledby="dependencies-label">
            <label id="dependencies-label" className="label text-xs mb-1.5 flex justify-between">
              <span>Dependencies</span>
              <span className="text-slate-500 font-normal">(Must complete before arrival)</span>
            </label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-900/50 rounded-lg border border-white/5 max-h-24 overflow-y-auto focus-within:ring-2 focus-within:ring-indigo-400">
              {processes.map(p => (
                <label 
                  key={p.pid} 
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs cursor-pointer transition-colors border ${
                    form.dependencies.includes(p.pid) 
                      ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' 
                      : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="opacity-0 w-0 h-0 absolute"
                    checked={form.dependencies.includes(p.pid)}
                    onChange={() => toggleDependency(p.pid)}
                    aria-label={`Depend on process ${p.pid}`}
                  />
                  <span aria-hidden="true">✓</span> {p.pid}
                </label>
              ))}
            </div>
          </div>
        )}

        <button type="submit" className="btn-primary w-full mt-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none">
          Add Process
        </button>
      </form>
    </div>
  );
}
