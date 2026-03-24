
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Dashboard from '@pages/Dashboard';
import Simulation from '@pages/Simulation';
import SavedSimulations from '@pages/SavedSimulations';
import About from '@pages/About';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '⚡' },
  { to: '/simulation', label: 'Simulation', icon: '📊' },
  { to: '/saved', label: 'Saved', icon: '💾' },
  { to: '/about', label: 'About', icon: 'ℹ️' }
];

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="glass sticky top-0 z-50" style={{ borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
        <div className="max-w-[1440px] mx-auto px-6 flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink 
            to="/dashboard" 
            className="flex items-center gap-3 no-underline focus:outline-none focus:ring-2 focus:ring-indigo-400 rounded-xl"
            aria-label="Scheduler Simulator Home"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-lg font-bold"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
              aria-hidden="true">
              S
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-none">Scheduler Simulator</h1>
              <p className="text-[10px] font-medium tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
                OS Scheduling Visualizer
              </p>
            </div>
          </NavLink>

          {/* Nav Links */}
          <nav className="flex items-center gap-1" aria-label="Main Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all no-underline focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                    isActive
                      ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8" id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/simulation" element={<Simulation />} />
          <Route path="/saved" element={<SavedSimulations />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs" style={{ color: 'var(--text-muted)' }}>
        Scheduler Simulator — Built by Dev Gaglani • SPIT • React + TypeScript
      </footer>
    </div>
  );
}
