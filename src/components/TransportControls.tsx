'use client';

import { motion } from 'framer-motion';
import { Play, Pause, SkipForward, Shuffle, RefreshCw } from 'lucide-react';
import { useRadioStore, STATIONS } from '@/store/radio';

export function TransportControls() {
  const { isPlaying, setPlaying, autoMix, toggleAutoMix, setStation, currentStation, randomizeVibes } = useRadioStore();

  const skipToNext = () => {
    const currentIndex = STATIONS.findIndex(s => s.id === currentStation.id);
    const nextIndex = (currentIndex + 1) % STATIONS.length;
    setStation(STATIONS[nextIndex]);
  };

  const shuffleStation = () => {
    const otherStations = STATIONS.filter(s => s.id !== currentStation.id);
    const randomStation = otherStations[Math.floor(Math.random() * otherStations.length)];
    setStation(randomStation);
    randomizeVibes();
  };

  return (
    <div className="flex items-center justify-center gap-3">
      {/* Auto-mix toggle */}
      <motion.button
        onClick={toggleAutoMix}
        className={`p-3 rounded-full transition-colors ${
          autoMix
            ? 'bg-[var(--accent)] text-[var(--background)]'
            : 'bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--foreground)]'
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title={autoMix ? 'Auto-mix enabled' : 'Auto-mix disabled'}
      >
        <RefreshCw className={`w-4 h-4 ${autoMix ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
      </motion.button>

      {/* Shuffle */}
      <motion.button
        onClick={shuffleStation}
        className="p-3 rounded-full bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title="Shuffle station & vibes"
      >
        <Shuffle className="w-4 h-4" />
      </motion.button>

      {/* Play/Pause - Main control */}
      <motion.button
        onClick={() => setPlaying(!isPlaying)}
        className="relative p-5 rounded-full bg-[var(--foreground)] text-[var(--background)]"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          boxShadow: isPlaying
            ? `0 0 30px ${currentStation.color}60, 0 0 60px ${currentStation.color}30`
            : '0 4px 20px rgba(0,0,0,0.3)'
        }}
      >
        <motion.div
          initial={false}
          animate={{ rotate: isPlaying ? 0 : 0, scale: isPlaying ? 1 : 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" fill="currentColor" />
          ) : (
            <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
          )}
        </motion.div>

        {/* Pulsing ring when playing */}
        {isPlaying && (
          <motion.div
            className="absolute inset-0 rounded-full border-2"
            style={{ borderColor: currentStation.color }}
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
      </motion.button>

      {/* Skip */}
      <motion.button
        onClick={skipToNext}
        className="p-3 rounded-full bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title="Next station"
      >
        <SkipForward className="w-4 h-4" />
      </motion.button>

      {/* Placeholder for symmetry */}
      <div className="w-10" />
    </div>
  );
}
