import { useEffect, useRef } from 'react';
import { useSimulationStore } from '@hooks/useSimulationStore';

export default function PlaybackControls() {
  const {
    isPlaying,
    playbackTime,
    playbackSpeed,
    results,
    activeResultIndex,
    togglePlay,
    setPlaybackTime,
    setPlaybackSpeed,
    resetPlayback
  } = useSimulationStore();

  const activeResult = results[activeResultIndex];
  const maxTime = activeResult ? activeResult.maxTime : 0;
  
  const lastUpdateRef = useRef<number>(performance.now());
  const animationRef = useRef<number>();

  // Animation Loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    lastUpdateRef.current = performance.now();

    const animate = (time: number) => {
      const deltaMs = time - lastUpdateRef.current;
      lastUpdateRef.current = time;

      // Calculate how many simulation "ticks" to advance based on real time + speed multiplier
      // Base: 1 simulation unit takes 1 real second (1000ms). Adjust this base rate if desired.
      const BASE_MS_PER_TICK = 1000;
      const ticksToAdd = (deltaMs / BASE_MS_PER_TICK) * playbackSpeed;

      useSimulationStore.setState((state) => {
        let newTime = state.playbackTime + ticksToAdd;
        if (newTime >= maxTime) {
          // Reached the end
          newTime = maxTime;
          return { playbackTime: newTime, isPlaying: false };
        }
        return { playbackTime: newTime };
      });

      if (useSimulationStore.getState().isPlaying) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, playbackSpeed, maxTime]);

  if (!activeResult) return null;

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlaybackTime(parseFloat(e.target.value));
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
  };

  return (
    <div 
      className="glass-panel p-4 mb-6 rounded-xl flex flex-col md:flex-row items-center gap-4"
      role="region" 
      aria-label="Simulation Playback Controls"
    >
      {/* Primary Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-indigo-500 hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900 flex items-center justify-center text-white transition-all"
          title={isPlaying ? 'Pause' : 'Play'}
          aria-label={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
          aria-pressed={isPlaying}
        >
          {isPlaying ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
          )}
        </button>

        <button
          onClick={resetPlayback}
          className="w-10 h-10 rounded-full btn-ghost flex items-center justify-center text-white transition-all focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-900"
          title="Stop & Reset"
          aria-label="Stop and Reset Simulation"
        >
          <svg className="w-5 h-5 text-slate-300 hover:text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Scrubber */}
      <div className="flex-1 w-full flex items-center gap-4">
        <span className="text-xs font-mono text-slate-400 w-12 text-right" aria-hidden="true">
          {playbackTime.toFixed(1)}s
        </span>
        <input
          type="range"
          min="0"
          max={maxTime}
          step="0.1"
          value={playbackTime}
          onChange={handleSeek}
          className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900"
          aria-label="Seek Simulation Time"
          aria-valuenow={playbackTime}
          aria-valuemin={0}
          aria-valuemax={maxTime}
          aria-valuetext={`${playbackTime.toFixed(1)} seconds`}
        />
        <span className="text-xs font-mono text-slate-400 w-12" aria-hidden="true">
          {maxTime.toFixed(1)}s
        </span>
      </div>

      {/* Speed Controls */}
      <div 
        className="flex bg-slate-800/50 rounded-lg p-1"
        role="group" 
        aria-label="Playback Speed"
      >
        {[0.5, 1, 2, 4].map((speed) => (
          <button
            key={speed}
            onClick={() => handleSpeedChange(speed)}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
              playbackSpeed === speed
                ? 'bg-indigo-500/20 text-indigo-300'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
            aria-label={`Set speed to ${speed}x`}
            aria-pressed={playbackSpeed === speed}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
}
