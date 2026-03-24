
import { useSimulationStore } from '@hooks/useSimulationStore';

export default function ProcessTable() {
  const { processes, removeProcess } = useSimulationStore();

  if (processes.length === 0) {
    return (
      <div className="glass p-6 text-center animate-fade-in">
        <p className="text-2xl mb-2">📋</p>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          No processes added yet. Add processes above or generate random ones.
        </p>
      </div>
    );
  }

  return (
    <div className="glass overflow-hidden animate-fade-in">
      <div className="px-5 py-3 flex items-center justify-between border-b" style={{ borderColor: 'var(--border-color)' }}>
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <span className="text-lg">📊</span>
          Process List
          <span className="tag tag-non-preemptive ml-1">{processes.length}</span>
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>PID</th>
              <th>Arrival</th>
              <th>Burst</th>
              <th>Priority</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p, i) => (
              <tr key={p.pid} style={{ animationDelay: `${i * 30}ms` }} className="animate-fade-in">
                <td>
                  <div className="flex items-center">
                    <span className="process-dot" style={{ backgroundColor: p.color }} />
                    <span className="font-semibold text-white">{p.pid}</span>
                  </div>
                </td>
                <td>{p.arrivalTime}</td>
                <td>{p.burstTime}</td>
                <td>{p.priority}</td>
                <td className="text-center">
                  <button
                    onClick={() => removeProcess(p.pid)}
                    className="btn-icon text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    title={`Remove ${p.pid}`}
                    aria-label={`Remove process ${p.pid}`}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
