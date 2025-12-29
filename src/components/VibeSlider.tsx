'use client';

import { motion } from 'framer-motion';
import { useRadioStore, VibeSettings } from '@/store/radio';

interface VibeSliderProps {
  param: keyof VibeSettings;
  label: string;
  icon: string;
  description?: string;
}

export function VibeSlider({ param, label, icon, description }: VibeSliderProps) {
  const { vibeSettings, setVibeParam, currentStation } = useRadioStore();
  const value = vibeSettings[param];

  return (
    <motion.div
      className="group"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="text-sm font-medium">{label}</span>
        </div>
        <span className="text-xs text-[var(--muted)] tabular-nums">{value}</span>
      </div>

      <div className="relative">
        {/* Track background */}
        <div className="absolute inset-0 h-2 top-1/2 -translate-y-1/2 rounded-full bg-[var(--surface)]" />

        {/* Filled track */}
        <motion.div
          className="absolute h-2 top-1/2 -translate-y-1/2 rounded-full left-0"
          style={{
            width: `${value}%`,
            background: `linear-gradient(90deg, ${currentStation.color}60, ${currentStation.color})`,
            boxShadow: value > 50 ? `0 0 ${value / 5}px ${currentStation.color}80` : 'none',
          }}
          initial={false}
          animate={{ width: `${value}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />

        {/* Input */}
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => setVibeParam(param, parseInt(e.target.value))}
          className="relative w-full h-6 cursor-pointer z-10"
          style={{
            // Override thumb color based on station
            ['--accent' as string]: currentStation.color,
          }}
        />
      </div>

      {description && (
        <div className="mt-1 text-xs text-[var(--muted)] opacity-0 group-hover:opacity-100 transition-opacity">
          {description}
        </div>
      )}
    </motion.div>
  );
}

export function VibeControls() {
  const { randomizeVibes } = useRadioStore();

  const vibes: VibeSliderProps[] = [
    { param: 'energy', label: 'Energy', icon: '⚡', description: 'Overall intensity and drive' },
    { param: 'groove', label: 'Groove', icon: '🎵', description: 'Rhythmic swing and bounce' },
    { param: 'bass', label: 'Bass', icon: '🔊', description: 'Low-end weight and punch' },
    { param: 'atmosphere', label: 'Atmosphere', icon: '🌙', description: 'Ambient textures and space' },
    { param: 'weird', label: 'Weird', icon: '👽', description: 'Experimental and unusual elements' },
    { param: 'chaos', label: 'Chaos', icon: '🌀', description: 'Randomness and unpredictability' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider">
          Vibe Controls
        </h3>
        <motion.button
          onClick={randomizeVibes}
          className="text-xs px-3 py-1.5 rounded-full bg-[var(--surface-elevated)] hover:bg-[var(--border)] transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🎲 Randomize
        </motion.button>
      </div>

      <div className="grid gap-4">
        {vibes.map((vibe, i) => (
          <motion.div
            key={vibe.param}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <VibeSlider {...vibe} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
