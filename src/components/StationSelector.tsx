'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useRadioStore, STATIONS, Station } from '@/store/radio';
import clsx from 'clsx';

export function StationSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentStation, setStation } = useRadioStore();

  const handleSelect = (station: Station) => {
    setStation(station);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <motion.button
        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] hover:border-[var(--muted)] transition-colors"
        onClick={() => setIsOpen(!isOpen)}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: currentStation.color, boxShadow: `0 0 10px ${currentStation.color}` }}
          />
          <div className="text-left">
            <div className="font-medium text-sm">{currentStation.name}</div>
            <div className="text-xs text-[var(--muted)]">{currentStation.genre}</div>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 text-[var(--muted)]" />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              className="absolute top-full left-0 right-0 mt-2 z-50 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] overflow-hidden shadow-2xl"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-2 max-h-80 overflow-y-auto">
                <div className="px-3 py-2 text-xs font-medium text-[var(--muted)] uppercase tracking-wider">
                  Select Station
                </div>
                {STATIONS.map((station) => (
                  <motion.button
                    key={station.id}
                    className={clsx(
                      'w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors text-left',
                      station.id === currentStation.id
                        ? 'bg-[var(--border)]'
                        : 'hover:bg-[var(--surface)]'
                    )}
                    onClick={() => handleSelect(station)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: station.color,
                        boxShadow: station.id === currentStation.id ? `0 0 10px ${station.color}` : 'none'
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{station.name}</div>
                      <div className="text-xs text-[var(--muted)] truncate">{station.description}</div>
                    </div>
                    <div className="text-xs text-[var(--muted)] flex-shrink-0">
                      {station.defaultBpm} BPM
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
