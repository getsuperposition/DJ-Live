'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Settings, ChevronDown } from 'lucide-react';
import { useRadioStore, KEYS, SCALES } from '@/store/radio';

export function AdvancedPanel() {
  const {
    showAdvanced,
    toggleAdvanced,
    advancedSettings,
    setAdvancedParam,
    currentStation,
  } = useRadioStore();

  return (
    <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] overflow-hidden">
      {/* Toggle header */}
      <motion.button
        onClick={toggleAdvanced}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-[var(--surface)] transition-colors"
        whileTap={{ scale: 0.99 }}
      >
        <div className="flex items-center gap-2 text-sm">
          <Settings className="w-4 h-4 text-[var(--muted)]" />
          <span className="font-medium">Advanced Controls</span>
        </div>
        <motion.div
          animate={{ rotate: showAdvanced ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 text-[var(--muted)]" />
        </motion.div>
      </motion.button>

      {/* Expandable content */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4 border-t border-[var(--border)]">
              {/* BPM */}
              <div className="pt-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">BPM</label>
                  <span className="text-sm tabular-nums text-[var(--accent)]">
                    {advancedSettings.bpm}
                  </span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="180"
                  value={advancedSettings.bpm}
                  onChange={(e) => setAdvancedParam('bpm', parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-[var(--muted)] mt-1">
                  <span>60</span>
                  <span>120</span>
                  <span>180</span>
                </div>
              </div>

              {/* Key selector */}
              <div>
                <label className="text-sm font-medium block mb-2">Key</label>
                <div className="grid grid-cols-7 gap-1">
                  {KEYS.map((key) => (
                    <motion.button
                      key={key}
                      onClick={() => setAdvancedParam('key', key)}
                      className={`px-2 py-1.5 text-xs rounded-md transition-colors ${
                        advancedSettings.key === key
                          ? 'bg-[var(--accent)] text-[var(--background)]'
                          : 'bg-[var(--surface)] hover:bg-[var(--border)]'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {key}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Scale selector */}
              <div>
                <label className="text-sm font-medium block mb-2">Scale</label>
                <div className="flex flex-wrap gap-1">
                  {SCALES.map((scale) => (
                    <motion.button
                      key={scale}
                      onClick={() => setAdvancedParam('scale', scale)}
                      className={`px-2 py-1.5 text-xs rounded-md transition-colors ${
                        advancedSettings.scale === scale
                          ? 'bg-[var(--accent)] text-[var(--background)]'
                          : 'bg-[var(--surface)] hover:bg-[var(--border)]'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {scale}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Swing */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Swing</label>
                  <span className="text-sm tabular-nums text-[var(--muted)]">
                    {advancedSettings.swing}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={advancedSettings.swing}
                  onChange={(e) => setAdvancedParam('swing', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Density */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium">Density</label>
                  <span className="text-sm tabular-nums text-[var(--muted)]">
                    {advancedSettings.density}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={advancedSettings.density}
                  onChange={(e) => setAdvancedParam('density', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Reset button */}
              <motion.button
                onClick={() => {
                  setAdvancedParam('bpm', currentStation.defaultBpm);
                  setAdvancedParam('key', currentStation.defaultKey);
                  setAdvancedParam('scale', 'Minor');
                  setAdvancedParam('swing', 0);
                  setAdvancedParam('density', 50);
                }}
                className="w-full py-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                whileTap={{ scale: 0.98 }}
              >
                Reset to station defaults
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
