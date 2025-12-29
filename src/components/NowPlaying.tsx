'use client';

import { motion } from 'framer-motion';
import { Radio, Wifi } from 'lucide-react';
import { useRadioStore } from '@/store/radio';
import { useEffect, useState } from 'react';

const TRACK_NAMES = [
  'Midnight Frequencies',
  'Endless Loop',
  'Neon Drift',
  'Deep Current',
  'Shadow Protocol',
  'Phase Shift',
  'Vapor Trail',
  'Signal Flow',
  'Dark Matter',
  'Pulse Width',
  'Zero Point',
  'Harmonic Series',
  'Spectral Analysis',
  'Quantum State',
  'Waveform',
];

export function NowPlaying() {
  const { isPlaying, currentStation, vibeSettings, advancedSettings } = useRadioStore();
  const [elapsed, setElapsed] = useState(0);

  // Generate pseudo-random track name based on vibes
  const trackName = TRACK_NAMES[
    Math.floor((vibeSettings.energy + vibeSettings.groove + vibeSettings.weird) / 3) % TRACK_NAMES.length
  ];

  // Elapsed time counter
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header with on-air indicator */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-[var(--muted)]" />
          <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">
            Now Playing
          </span>
        </div>

        {/* On Air badge */}
        <motion.div
          className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
            isPlaying
              ? 'bg-red-500/20 text-red-400'
              : 'bg-[var(--surface)] text-[var(--muted)]'
          }`}
          animate={isPlaying ? { opacity: [1, 0.6, 1] } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isPlaying ? 'bg-red-500' : 'bg-[var(--muted)]'
            }`}
          />
          {isPlaying ? 'ON AIR' : 'OFFLINE'}
        </motion.div>
      </div>

      {/* Track info */}
      <div className="space-y-1">
        <motion.h2
          className="text-lg font-semibold truncate"
          key={trackName}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {trackName}
        </motion.h2>

        <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: currentStation.color }}
          />
          <span>{currentStation.name}</span>
          <span className="opacity-50">•</span>
          <span>{currentStation.genre}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[var(--border)]">
        <div className="flex-1">
          <div className="text-xs text-[var(--muted)] mb-0.5">BPM</div>
          <div className="text-sm font-mono" style={{ color: currentStation.color }}>
            {advancedSettings.bpm}
          </div>
        </div>
        <div className="flex-1">
          <div className="text-xs text-[var(--muted)] mb-0.5">Key</div>
          <div className="text-sm font-mono">{advancedSettings.key}</div>
        </div>
        <div className="flex-1">
          <div className="text-xs text-[var(--muted)] mb-0.5">Energy</div>
          <div className="text-sm font-mono">{vibeSettings.energy}%</div>
        </div>
        <div className="flex-1 text-right">
          <div className="text-xs text-[var(--muted)] mb-0.5">Time</div>
          <div className="text-sm font-mono tabular-nums">
            {isPlaying ? formatTime(elapsed) : '--:--'}
          </div>
        </div>
      </div>

      {/* Connection status */}
      {isPlaying && (
        <motion.div
          className="flex items-center gap-2 mt-3 pt-3 border-t border-[var(--border)] text-xs text-[var(--muted)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Wifi className="w-3 h-3 text-green-400" />
          <span>Connected to generative stream</span>
          <motion.span
            className="ml-auto opacity-50"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            ●●●
          </motion.span>
        </motion.div>
      )}
    </motion.div>
  );
}
