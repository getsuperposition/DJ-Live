'use client';

import { motion } from 'framer-motion';
import { Radio, Info } from 'lucide-react';
import { useRadioStore } from '@/store/radio';

export function Header() {
  const { isPlaying, currentStation } = useRadioStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-[var(--border)]">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="relative">
            <Radio className="w-6 h-6" style={{ color: currentStation.color }} />
            {isPlaying && (
              <motion.div
                className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500"
                animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight">
              DJ
              <span style={{ color: currentStation.color }}>.</span>
              LIVE
            </h1>
            <p className="text-[10px] text-[var(--muted)] -mt-0.5 tracking-wider uppercase">
              Generative Radio
            </p>
          </div>
        </motion.div>

        {/* Right side actions */}
        <motion.div
          className="flex items-center gap-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <motion.a
            href="#about"
            className="p-2 rounded-lg hover:bg-[var(--surface-elevated)] transition-colors text-[var(--muted)] hover:text-[var(--foreground)]"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="About"
          >
            <Info className="w-4 h-4" />
          </motion.a>
        </motion.div>
      </div>
    </header>
  );
}
