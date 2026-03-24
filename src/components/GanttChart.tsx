import { useMemo, useState } from 'react';
import { ScheduleEvent, IProcess } from '@models/types';
import { COLOR_PALETTE } from '@utils/constants';

interface GanttChartProps {
  eventLog: ScheduleEvent[];
  processes: IProcess[];
  maxTime: number;
  algorithmName?: string;
  compact?: boolean;
  currentTime?: number; // For animation playback — undefined = show all
}

export default function GanttChart({ eventLog, processes, maxTime, algorithmName, compact = false, currentTime }: GanttChartProps) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; event: ScheduleEvent } | null>(null);

  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    processes.forEach((p, i) => {
      map[p.pid] = p.color || COLOR_PALETTE[i % COLOR_PALETTE.length];
    });
    return map;
  }, [processes]);

  const displayEvents = useMemo(() => eventLog.filter((e) => ['run', 'io', 'context_switch'].includes(e.eventType)), [eventLog]);
  const pids = useMemo(() => [...new Set(displayEvents.map((e) => e.pid))], [displayEvents]);

  // When currentTime is provided, only show events that have started
  const visibleEvents = useMemo(() => {
    if (currentTime === undefined) return displayEvents;
    return displayEvents.filter((e) => e.startTime < currentTime);
  }, [displayEvents, currentTime]);

  if (displayEvents.length === 0) {
    return (
      <div className="text-center py-8" style={{ color: 'var(--text-muted)' }}>
        <p className="text-2xl mb-1">📊</p>
        <p className="text-sm">No events to display</p>
      </div>
    );
  }

  const rowHeight = compact ? 28 : 40;
  const labelWidth = compact ? 48 : 64;
  const headerHeight = compact ? 24 : 32;
  const chartWidth = 800;
  const chartHeight = pids.length * rowHeight + headerHeight + 20;
  const timeScale = (chartWidth - labelWidth - 20) / Math.max(maxTime, 1);

  const timeMarks: number[] = [];
  const step = maxTime <= 10 ? 1 : maxTime <= 25 ? 2 : maxTime <= 50 ? 5 : 10;
  for (let t = 0; t <= maxTime; t += step) timeMarks.push(t);

  const isAnimating = currentTime !== undefined;

  return (
    <div className="relative">
      {algorithmName && !compact && (
        <div className="flex items-center gap-2 mb-2">
          <h4 className="text-sm font-semibold text-white">{algorithmName}</h4>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            ({displayEvents.length} events, {maxTime} time units)
          </span>
        </div>
      )}

      <div className="overflow-x-auto">
        <svg
          width={chartWidth}
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full"
          style={{ minWidth: compact ? 300 : 600 }}
        >
          <defs>
            <pattern id="stripe-pattern" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="4" height="8" fill="rgba(255,255,255,0.2)"/>
            </pattern>
          </defs>

          {/* Background grid lines */}
          {timeMarks.map((t) => (
            <line
              key={`grid-${t}`}
              x1={labelWidth + t * timeScale}
              y1={headerHeight}
              x2={labelWidth + t * timeScale}
              y2={chartHeight - 20}
              stroke="rgba(99, 102, 241, 0.08)"
              strokeWidth={1}
            />
          ))}

          {/* Time axis labels */}
          {timeMarks.map((t) => (
            <text
              key={`time-${t}`}
              x={labelWidth + t * timeScale}
              y={headerHeight - 6}
              textAnchor="middle"
              fill="#64748b"
              fontSize={compact ? 9 : 10}
              fontFamily="Fira Code, monospace"
            >
              {t}
            </text>
          ))}

          {/* Process rows */}
          {pids.map((pid, rowIdx) => {
            const y = headerHeight + rowIdx * rowHeight;
            const processEvents = visibleEvents.filter((e) => e.pid === pid);
            const color = colorMap[pid] || '#6366f1';

            return (
              <g key={pid}>
                {/* Row background (alternating) */}
                {rowIdx % 2 === 0 && (
                  <rect
                    x={0}
                    y={y}
                    width={chartWidth}
                    height={rowHeight}
                    fill="rgba(99, 102, 241, 0.02)"
                  />
                )}

                {/* PID label */}
                <text
                  x={compact ? 6 : 10}
                  y={y + rowHeight / 2 + 4}
                  fill="#94a3b8"
                  fontSize={compact ? 10 : 12}
                  fontWeight={600}
                  fontFamily="Fira Code, monospace"
                >
                  {pid}
                </text>

                {/* Event blocks */}
                {processEvents.map((event, eIdx) => {
                  const blockStart = event.startTime;
                  // If animating, truncate end time to currentTime
                  const blockEnd = (isAnimating && currentTime !== undefined && event.endTime > currentTime)
                    ? currentTime
                    : event.endTime;
                  
                  const x = labelWidth + blockStart * timeScale;
                  const w = Math.max((blockEnd - blockStart) * timeScale, 2);
                  const blockH = event.eventType === 'context_switch' ? rowHeight * 0.4 : rowHeight * 0.65;
                  const blockY = y + (rowHeight - blockH) / 2;
                  const isActive = isAnimating && currentTime !== undefined && event.startTime <= currentTime && event.endTime > currentTime;
                  const isIo = event.eventType === 'io';
                  const isCs = event.eventType === 'context_switch';

                  return (
                    <g
                      key={`${pid}-${eIdx}`}
                      className="gantt-block cursor-pointer"
                      onMouseEnter={(e) => {
                        const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
                        setTooltip({ x: rect.left, y: rect.top - 8, event });
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    >
                      <rect
                        x={x}
                        y={blockY}
                        width={w}
                        height={blockH}
                        rx={compact ? 3 : 5}
                        fill={isCs ? '#475569' : color}
                        opacity={isActive ? 1 : (isIo ? 0.7 : 0.85)}
                      />
                      {isIo && (
                        <rect
                          x={x}
                          y={blockY}
                          width={w}
                          height={blockH}
                          rx={compact ? 3 : 5}
                          fill="url(#stripe-pattern)"
                          style={{ pointerEvents: 'none' }}
                        />
                      )}
                      {/* Active glow */}
                      {isActive && (
                        <rect
                          x={x}
                          y={blockY}
                          width={w}
                          height={blockH}
                          rx={compact ? 3 : 5}
                          fill="none"
                          stroke={color}
                          strokeWidth={2}
                          opacity={0.6}
                        />
                      )}
                      {/* Duration label inside block */}
                      {w > (compact ? 18 : 28) && (
                        <text
                          x={x + w / 2}
                          y={blockY + blockH / 2 + (compact ? 3 : 4)}
                          textAnchor="middle"
                          fill="white"
                          fontSize={compact ? 8 : 10}
                          fontWeight={600}
                          fontFamily="Fira Code, monospace"
                        >
                          {event.endTime - event.startTime}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Playhead — vertical line showing current time */}
          {isAnimating && currentTime !== undefined && (
            <g>
              <line
                x1={labelWidth + currentTime * timeScale}
                y1={headerHeight - 4}
                x2={labelWidth + currentTime * timeScale}
                y2={chartHeight - 20}
                stroke="#f43f5e"
                strokeWidth={2}
                strokeDasharray="4 2"
              />
              {/* Playhead triangle */}
              <polygon
                points={`${labelWidth + currentTime * timeScale - 5},${headerHeight - 6} ${labelWidth + currentTime * timeScale + 5},${headerHeight - 6} ${labelWidth + currentTime * timeScale},${headerHeight + 2}`}
                fill="#f43f5e"
              />
              {/* Time label at playhead */}
              <text
                x={labelWidth + currentTime * timeScale}
                y={headerHeight - 10}
                textAnchor="middle"
                fill="#f43f5e"
                fontSize={9}
                fontWeight={700}
                fontFamily="Fira Code, monospace"
              >
                {currentTime.toFixed(1)}
              </text>
            </g>
          )}

          {/* Bottom axis line */}
          <line
            x1={labelWidth}
            y1={chartHeight - 20}
            x2={chartWidth}
            y2={chartHeight - 20}
            stroke="rgba(99, 102, 241, 0.15)"
            strokeWidth={1}
          />

          {/* Bottom time labels */}
          {timeMarks.map((t) => (
            <text
              key={`bottom-${t}`}
              x={labelWidth + t * timeScale}
              y={chartHeight - 6}
              textAnchor="middle"
              fill="#64748b"
              fontSize={compact ? 9 : 10}
              fontFamily="Fira Code, monospace"
            >
              {t}
            </text>
          ))}
        </svg>
      </div>

      {/* Tooltip */}
      {tooltip && !compact && (
        <div
          className="fixed z-50 glass-sm px-3 py-2 text-xs pointer-events-none"
          style={{ left: tooltip.x, top: tooltip.y, transform: 'translate(-50%, -100%)' }}
        >
          <div className="font-semibold text-white">{tooltip.event.pid}</div>
          <div style={{ color: 'var(--text-secondary)' }}>
            {tooltip.event.startTime} → {tooltip.event.endTime}
            <span className="ml-2">(Δ{tooltip.event.endTime - tooltip.event.startTime})</span>
          </div>
        </div>
      )}
    </div>
  );
}
