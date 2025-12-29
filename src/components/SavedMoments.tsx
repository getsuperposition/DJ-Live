'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Trash2, Play, Plus, X, Bookmark } from 'lucide-react';
import { useRadioStore, STATIONS } from '@/store/radio';

export function SavedMoments() {
  const { savedMoments, saveMoment, loadMoment, deleteMoment } = useRadioStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleSave = () => {
    if (newName.trim()) {
      saveMoment(newName.trim());
      setNewName('');
      setIsAdding(false);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-[var(--muted)]" />
          <span className="text-sm font-medium">Saved Moments</span>
          {savedMoments.length > 0 && (
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-[var(--border)] text-[var(--muted)]">
              {savedMoments.length}
            </span>
          )}
        </div>
        <motion.button
          onClick={() => setIsAdding(true)}
          className="p-1.5 rounded-md hover:bg-[var(--border)] transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          title="Save current moment"
        >
          <Plus className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Add new moment form */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[var(--border)]"
          >
            <div className="p-3 flex gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name this moment..."
                className="flex-1 px-3 py-2 text-sm rounded-lg bg-[var(--surface)] border border-[var(--border)] focus:border-[var(--accent)] outline-none transition-colors"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave();
                  if (e.key === 'Escape') setIsAdding(false);
                }}
              />
              <motion.button
                onClick={handleSave}
                className="px-3 py-2 rounded-lg bg-[var(--accent)] text-[var(--background)] text-sm font-medium"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Save
              </motion.button>
              <motion.button
                onClick={() => setIsAdding(false)}
                className="p-2 rounded-lg hover:bg-[var(--border)]"
                whileTap={{ scale: 0.95 }}
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Moments list */}
      <div className="max-h-64 overflow-y-auto">
        {savedMoments.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <Heart className="w-8 h-8 mx-auto mb-2 text-[var(--muted)] opacity-50" />
            <p className="text-sm text-[var(--muted)]">No saved moments yet</p>
            <p className="text-xs text-[var(--muted)] opacity-70 mt-1">
              Capture your favorite vibes
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {savedMoments.map((moment, index) => {
              const station = STATIONS.find((s) => s.id === moment.stationId);
              return (
                <motion.div
                  key={moment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--surface)] transition-colors"
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: station?.color || '#666' }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{moment.name}</div>
                    <div className="text-xs text-[var(--muted)] truncate">
                      {station?.name || 'Unknown'} • {formatTime(moment.timestamp)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <motion.button
                      onClick={() => loadMoment(moment)}
                      className="p-1.5 rounded-md hover:bg-[var(--border)] text-[var(--accent)]"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      title="Load moment"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </motion.button>
                    <motion.button
                      onClick={() => deleteMoment(moment.id)}
                      className="p-1.5 rounded-md hover:bg-[var(--border)] text-red-400"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      title="Delete moment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
