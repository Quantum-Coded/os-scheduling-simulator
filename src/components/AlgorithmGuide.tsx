

interface AlgorithmGuideProps {
  onClose: () => void;
}

export default function AlgorithmGuide({ onClose }: AlgorithmGuideProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in" aria-modal="true" role="dialog" aria-labelledby="guide-title">
      <div className="glass-panel w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl border border-white/10 shadow-2xl overflow-hidden focus:outline-none" tabIndex={-1}>
        
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/10 bg-white/5">
          <h2 id="guide-title" className="text-lg font-bold text-white flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">📖</span> Core Concepts & Algorithm Guide
          </h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            aria-label="Close guide"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          {/* Core Concepts */}
          <section>
            <h3 className="text-md font-semibold text-indigo-300 mb-4 border-b border-indigo-500/20 pb-2">Core OS Scheduling Concepts</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-sm p-4">
                <h4 className="font-medium text-white mb-1">Preemptive vs. Non-Preemptive</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  <strong className="text-slate-300">Non-Preemptive</strong> algorithms let a process run until it yields or finishes its burst. 
                  <strong className="text-slate-300"> Preemptive</strong> algorithms can interrupt a running process mid-execution to let a higher-priority process take the CPU.
                </p>
              </div>
              <div className="glass-sm p-4">
                <h4 className="font-medium text-white mb-1">Key Metrics</h4>
                <ul className="text-sm text-slate-400 leading-relaxed list-disc list-inside">
                  <li><strong className="text-slate-300">Turnaround Time (TAT)</strong>: Completion Time − Arrival Time</li>
                  <li><strong className="text-slate-300">Waiting Time (WT)</strong>: TAT − Total CPU Time − Total I/O Time</li>
                  <li><strong className="text-slate-300">Response Time (RT)</strong>: First CPU Start − Arrival Time</li>
                </ul>
              </div>
              <div className="glass-sm p-4">
                <h4 className="font-medium text-white mb-1">Context Switch Penalty</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  The real-world overhead time the OS kernel takes to save the state of the old process and load the new one. Represented as grey blocks on the timeline.
                </p>
              </div>
              <div className="glass-sm p-4">
                <h4 className="font-medium text-white mb-1">I/O Bursts</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Processes often read from disks or wait for network (I/O) instead of just using the CPU. When a process does I/O, it leaves the Ready Queue, letting others use the CPU.
                </p>
              </div>
            </div>
          </section>

          {/* Algorithms */}
          <section>
            <h3 className="text-md font-semibold text-indigo-300 mb-4 border-b border-indigo-500/20 pb-2">The 11 Algorithms</h3>
            <div className="space-y-3">
              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  FCFS <span className="tag tag-non-preemptive">First Come, First Served</span>
                </h4>
                <p className="text-sm text-slate-400">The simplest algorithm. Processes are executed in the exact order they arrive in the ready queue. Can suffer from the "Convoy Effect" where short jobs wait behind long ones.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  SJF <span className="tag tag-non-preemptive">Shortest Job First</span>
                </h4>
                <p className="text-sm text-slate-400">Selects the waiting process with the smallest execution time. Provably optimal for minimizing average waiting time, but requires knowing the burst time in advance.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  SRTF <span className="tag tag-preemptive">Shortest Remaining Time First</span>
                </h4>
                <p className="text-sm text-slate-400">The preemptive version of SJF. If a new process arrives with a burst time shorter than what is left of the currently executing process, the CPU is preempted.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  RR <span className="tag tag-preemptive">Round Robin</span>
                </h4>
                <p className="text-sm text-slate-400">Designed for time-sharing systems. Each process gets a small fixed slice of CPU time (Time Quantum). Once exhausted, it is preempted and put at the back of the queue. Highly responsive.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  Priority <span className="tag border border-slate-600/50 text-slate-300 bg-slate-800">Preemptive & Non-Preemptive</span>
                </h4>
                <p className="text-sm text-slate-400">CPU is allocated to the process with the highest priority. Equal-priority processes use FCFS. Preemptive priority directly interrupts lower priority tasks; non-preemptive waits for them to finish.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  HRRN <span className="tag tag-non-preemptive">Highest Response Ratio Next</span>
                </h4>
                <p className="text-sm text-slate-400">An extension of SJF that mitigates starvation by factoring in waiting time. Priority = `(Wait Time + Burst Time) / Burst Time`. Long jobs eventually get boosted to the highest priority.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  LJF & LRTF <span className="tag border border-slate-600/50 text-slate-300 bg-slate-800">Longest Job First / Longest Remaining Time</span>
                </h4>
                <p className="text-sm text-slate-400">The inverse of SJF/SRTF. Chooses the process that has the largest burst requirement. Often used as an academic inverse-case study rather than in modern OS kernels.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  MLQ <span className="tag tag-non-preemptive">Multi-Level Queue</span>
                </h4>
                <p className="text-sm text-slate-400">Strictly partitions the ready queue into multiple distinct queues based on priority tiers. High-tier queues must be completely empty before lower-tier queues can execute.</p>
              </div>

              <div className="glass-sm p-4">
                <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                  MLFQ <span className="tag tag-preemptive">Multi-Level Feedback Queue</span>
                </h4>
                <p className="text-sm text-slate-400">The gold standard algorithm used in modern OS (Windows, macOS). Has multiple queues with varying time quanta. Processes drop a queue tier if they consume their full slice, but move back up if they wait too long (Aging).</p>
              </div>
            </div>
          </section>

        </div>
        
        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 bg-white/5 flex justify-end">
          <button 
             onClick={onClose}
             className="btn-primary focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
