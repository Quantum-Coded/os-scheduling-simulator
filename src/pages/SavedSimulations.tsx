import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSavedSimulations, deleteSimulation, renameSimulation, SavedSimulation } from '@services/storage';
import { useSimulationStore } from '@hooks/useSimulationStore';

export default function SavedSimulations() {
  const navigate = useNavigate();
  const [savedSims, setSavedSims] = useState<SavedSimulation[]>([]);
  const { loadSimulation } = useSimulationStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    setSavedSims(getSavedSimulations());
  }, []);

  const handleRestore = (sim: SavedSimulation) => {
    loadSimulation(sim);
    navigate('/simulation');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this simulation?')) {
      deleteSimulation(id);
      setSavedSims(getSavedSimulations());
    }
  };

  const startRename = (sim: SavedSimulation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(sim.id);
    setEditName(sim.name);
  };

  const saveRename = (id: string, e: React.FormEvent | React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (editName.trim()) {
      renameSimulation(id, editName.trim());
      setSavedSims(getSavedSimulations());
    }
    setEditingId(null);
  };

  if (savedSims.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
        <div className="glass p-8 text-center max-w-md">
          <p className="text-5xl mb-4">💾</p>
          <h2 className="text-xl font-bold text-white mb-2">No Saved Simulations</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            Run a simulation from the Dashboard and click "Save Simulation" to keep it here.
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary flex items-center gap-2 mx-auto">
            <span>←</span> Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
          <span>💾</span> Saved Simulations
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          View, rename, or restore previously saved scheduling runs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {savedSims.map((sim) => (
          <div 
            key={sim.id} 
            className="glass p-5 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col"
            onClick={() => handleRestore(sim)}
          >
            <div className="flex items-start justify-between mb-3">
              {editingId === sim.id ? (
                <form 
                  className="flex-1 mr-2" 
                  onClick={(e) => e.stopPropagation()}
                  onSubmit={(e) => saveRename(sim.id, e)}
                >
                  <input
                    type="text"
                    autoFocus
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={(e) => saveRename(sim.id, e as any)}
                    className="w-full bg-slate-900 border border-indigo-500/50 rounded px-2 py-1 text-sm text-white focus:outline-none"
                  />
                </form>
              ) : (
                <h3 className="text-lg font-bold text-white truncate max-w-[200px]" title={sim.name}>
                  {sim.name}
                </h3>
              )}
              
              <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => startRename(sim, e)}
                  className="p-1.5 text-slate-400 hover:text-indigo-400 btn-ghost rounded"
                  title="Rename"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
                <button 
                  onClick={(e) => handleDelete(sim.id, e)}
                  className="p-1.5 text-slate-400 hover:text-red-400 btn-ghost rounded"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-400 mb-4 font-mono">
              {new Date(sim.createdAt).toLocaleString()}
            </div>

            <div className="mt-auto space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Algorithms:</span>
                <span className="text-white font-medium truncate max-w-[120px]" title={sim.selectedAlgorithms.join(', ')}>
                  {sim.selectedAlgorithms.join(', ')}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Processes:</span>
                <span className="text-white font-medium">{sim.processes.length}</span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-white/5 mx-[-1.25rem] px-5 text-center text-xs text-indigo-400 font-medium group-hover:text-indigo-300 transition-colors">
              Click to Restore Simulation →
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
