import { useMemo } from 'react';
import { ScheduleEvent, IProcess } from '@models/types';
import { COLOR_PALETTE } from '@utils/constants';

interface QueueViewProps {
  eventLog: ScheduleEvent[];
  processes: IProcess[];
  maxTime: number;
  currentTime?: number; // For animation (Phase 7), defaults to maxTime
}

export default function QueueView({ eventLog, processes, maxTime, currentTime }: QueueViewProps) {
  const time = currentTime ?? maxTime;

  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    processes.forEach((p, i) => {
      map[p.pid] = p.color || COLOR_PALETTE[i % COLOR_PALETTE.length];
    });
    return map;
  }, [processes]);

  // Compute queue state at given time
  const queueState = useMemo(() => {
    const runEvents = eventLog.filter((e) => e.eventType === 'run');
    const completedPids = new Set<string>();
    let runningPid: string | null = null;
    const readyPids: string[] = [];

    // Track which processes have completed
    for (const event of runEvents) {
      if (event.endTime <= time) {
        // Check if this is the last event for this process
        const laterEvents = runEvents.filter(
          (e) => e.pid === event.pid && e.startTime >= event.endTime
        );
        if (laterEvents.length === 0) {
          completedPids.add(event.pid);
        }
      }
    }

    // Find the process running at `time`
    for (const event of runEvents) {
      if (event.startTime <= time && event.endTime > time) {
        runningPid = event.pid;
        break;
      }
    }

    // Find arrived but not complete and not running processes
    for (const p of processes) {
      if (
        p.arrivalTime <= time &&
        !completedPids.has(p.pid) &&
        p.pid !== runningPid
      ) {
        readyPids.push(p.pid);
      }
    }

    return {
      running: runningPid,
      ready: readyPids,
      completed: Array.from(completedPids)
    };
  }, [eventLog, processes, time]);

  const renderProcessChip = (pid: string, variant: 'running' | 'ready' | 'completed') => {
    const color = colorMap[pid] || '#6366f1';
    const styles: Record<string, React.CSSProperties> = {
      running: {
        background: color,
        color: 'white',
        boxShadow: `0 0 12px ${color}60`,
        border: '2px solid white'
      },
      ready: {
        background: `${color}30`,
        color: color,
        border: `1px solid ${color}50`
      },
      completed: {
        background: 'rgba(16, 185, 129, 0.1)',
        color: '#34d399',
        border: '1px solid rgba(16, 185, 129, 0.2)'
      }
    };

    return (
      <div
        key={pid}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all animate-fade-in"
        style={{ ...styles[variant], fontFamily: 'Fira Code, monospace' }}
      >
        {variant === 'running' && <span className="animate-pulse">●</span>}
        {variant === 'completed' && <span>✓</span>}
        {pid}
      </div>
    );
  };

  return (
    <div className="glass p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-white flex items-center gap-2">
          <span className="text-lg">🔄</span> Queue State
        </h4>
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          t = {Math.round(time * 10) / 10}
        </span>
      </div>

      <div className="space-y-4">
        {/* CPU / Running */}
        <div>
          <div className="label mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Running (CPU)
          </div>
          <div className="glass-sm p-3 min-h-[40px] flex items-center gap-2 flex-wrap">
            {queueState.running ? (
              renderProcessChip(queueState.running, 'running')
            ) : (
              <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                Idle
              </span>
            )}
          </div>
        </div>

        {/* Ready Queue */}
        <div>
          <div className="label mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Ready Queue ({queueState.ready.length})
          </div>
          <div className="glass-sm p-3 min-h-[40px] flex items-center gap-2 flex-wrap">
            {queueState.ready.length > 0 ? (
              queueState.ready.map((pid) => renderProcessChip(pid, 'ready'))
            ) : (
              <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                Empty
              </span>
            )}
          </div>
        </div>

        {/* Completed */}
        <div>
          <div className="label mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Completed ({queueState.completed.length})
          </div>
          <div className="glass-sm p-3 min-h-[40px] flex items-center gap-2 flex-wrap">
            {queueState.completed.length > 0 ? (
              queueState.completed.map((pid) => renderProcessChip(pid, 'completed'))
            ) : (
              <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                None yet
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
