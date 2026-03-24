export default function About() {
  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-bold mb-3">
          <span className="gradient-text">About This Project</span>
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          An interactive OS scheduling algorithm simulator built for learning and exploration.
        </p>
      </div>

      {/* Developer Card */}
      <div className="glass p-8 mb-6">
        <div className="flex items-center gap-5 mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            aria-hidden="true"
          >
            DG
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Dev Gaglani</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Developer</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-sm p-4 flex items-center gap-4">
            <span className="text-2xl" aria-hidden="true">🎓</span>
            <div>
              <div className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                College
              </div>
              <div className="text-white font-semibold">Sardar Patel Institute of Technology (SPIT)</div>
            </div>
          </div>

          <div className="glass-sm p-4 flex items-center gap-4">
            <span className="text-2xl" aria-hidden="true">💻</span>
            <div>
              <div className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Project
              </div>
              <div className="text-white font-semibold">OS Scheduling Algorithm Simulator</div>
            </div>
          </div>

          <div className="glass-sm p-4 flex items-center gap-4">
            <span className="text-2xl" aria-hidden="true">🔗</span>
            <div>
              <div className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                GitHub
              </div>
              <a
                href="https://github.com/Quantum-Coded/os-scheduling-simulator"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
              >
                Quantum-Coded/os-scheduling-simulator
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Project Info */}
      <div className="glass p-8 mb-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span aria-hidden="true">📊</span> What is this?
        </h3>
        <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
          This simulator lets you visualize and compare <strong className="text-white">11 different CPU scheduling algorithms</strong> used
          in operating systems. It's designed as an educational tool to help students understand how processes are
          scheduled, context-switched, and managed by an OS kernel.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { value: '11', label: 'Algorithms' },
            { value: '4x', label: 'Playback Speeds' },
            { value: 'PDF', label: 'Export Support' },
            { value: 'CSV', label: 'Import/Export' }
          ].map((stat) => (
            <div key={stat.label} className="glass-sm metric-card">
              <div className="metric-value text-sm gradient-text">{stat.value}</div>
              <div className="metric-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack */}
      <div className="glass p-8">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span aria-hidden="true">🛠️</span> Tech Stack
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { name: 'React 18', color: '#61dafb' },
            { name: 'TypeScript', color: '#3178c6' },
            { name: 'Vite', color: '#646cff' },
            { name: 'Tailwind CSS', color: '#38bdf8' },
            { name: 'D3.js', color: '#f9a03c' },
            { name: 'Zustand', color: '#f59e0b' }
          ].map((tech) => (
            <div key={tech.name} className="glass-sm p-3 flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: tech.color }}
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-white">{tech.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
