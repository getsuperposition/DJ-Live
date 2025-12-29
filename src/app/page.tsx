'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Header } from '@/components/Header';
import { Visualizer } from '@/components/Visualizer';
import { StationSelector } from '@/components/StationSelector';
import { VibeControls } from '@/components/VibeSlider';
import { TransportControls } from '@/components/TransportControls';
import { AdvancedPanel } from '@/components/AdvancedPanel';
import { SavedMoments } from '@/components/SavedMoments';
import { NowPlaying } from '@/components/NowPlaying';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useRadioStore } from '@/store/radio';
import { Volume2 } from 'lucide-react';

export default function Home() {
  const [audioStarted, setAudioStarted] = useState(false);
  const { initAudio } = useAudioEngine();
  const { currentStation } = useRadioStore();

  const handleStartAudio = async () => {
    await initAudio();
    setAudioStarted(true);
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />

      {/* Audio start overlay */}
      <AnimatePresence>
        {!audioStarted && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-[var(--background)]"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="text-center px-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {/* Abstract logo animation */}
              <motion.div
                className="relative w-32 h-32 mx-auto mb-8"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-full border"
                    style={{
                      borderColor: currentStation.color,
                      opacity: 0.2 + i * 0.2,
                    }}
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 180, 360],
                    }}
                    transition={{
                      duration: 4 + i,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: i * 0.5,
                    }}
                  />
                ))}
                <div
                  className="absolute inset-0 m-auto w-4 h-4 rounded-full"
                  style={{ backgroundColor: currentStation.color }}
                />
              </motion.div>

              <h1 className="text-3xl font-bold mb-2">
                DJ<span style={{ color: currentStation.color }}>.</span>LIVE
              </h1>
              <p className="text-[var(--muted)] mb-8 max-w-xs mx-auto">
                Generative radio station powered by AI. Infinite music, endless vibes.
              </p>

              <motion.button
                onClick={handleStartAudio}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[var(--foreground)] text-[var(--background)] font-medium text-lg"
                whileHover={{ scale: 1.05, boxShadow: `0 0 40px ${currentStation.color}60` }}
                whileTap={{ scale: 0.95 }}
              >
                <Volume2 className="w-5 h-5" />
                Enter the Station
              </motion.button>

              <p className="text-xs text-[var(--muted)] mt-4 opacity-60">
                Click to enable audio
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="pt-14 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Visualizer section */}
          <motion.section
            className="py-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Visualizer />
          </motion.section>

          {/* Transport controls */}
          <motion.section
            className="py-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <TransportControls />
          </motion.section>

          {/* Main grid */}
          <div className="grid md:grid-cols-2 gap-6 py-6">
            {/* Left column */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              {/* Station selector */}
              <div>
                <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mb-3">
                  Station
                </h3>
                <StationSelector />
              </div>

              {/* Now playing */}
              <NowPlaying />

              {/* Advanced panel */}
              <AdvancedPanel />
            </motion.div>

            {/* Right column */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              {/* Vibe controls */}
              <div className="rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4">
                <VibeControls />
              </div>

              {/* Saved moments */}
              <SavedMoments />
            </motion.div>
          </div>

          {/* Footer info */}
          <motion.footer
            id="about"
            className="py-8 mt-8 border-t border-[var(--border)] text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
              DJ.LIVE generates endless, evolving electronic music using AI synthesis.
              Adjust the vibe controls to shape the sound, or let auto-mix guide the journey.
            </p>
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-[var(--muted)] opacity-60">
              <span>Built with Tone.js</span>
              <span>•</span>
              <span>Generative Audio</span>
              <span>•</span>
              <span>Underground Vibes</span>
            </div>
          </motion.footer>
        </div>
      </main>

      {/* Background gradient effect */}
      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${currentStation.color}15 0%, transparent 50%)`,
        }}
      />
    </div>
  );
}
