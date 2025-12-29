'use client';

import { useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useRadioStore } from '@/store/radio';

export function Visualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const { isPlaying, vibeSettings, currentStation, advancedSettings } = useRadioStore();

  const barCount = 64;
  // Pre-generate random heights using a seeded approach for stability
  const baseHeights = useMemo(() => {
    const seed = 42;
    const heights: number[] = [];
    for (let i = 0; i < barCount; i++) {
      // Simple deterministic pseudo-random based on index
      heights.push(((seed * (i + 1) * 9301 + 49297) % 233280) / 233280);
    }
    return heights;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    let time = 0;
    const heights = [...baseHeights];
    const targetHeights = [...baseHeights];
    const velocities = Array(barCount).fill(0);

    const animate = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      const { energy, weird, bass, atmosphere, groove, chaos } = vibeSettings;
      const bpm = advancedSettings.bpm;

      // Calculate animation parameters from vibes
      const speed = (bpm / 120) * (1 + energy / 100);
      const chaosLevel = chaos / 100;
      const weirdness = weird / 100;
      const bassBoost = bass / 100;
      const atmosphereLevel = atmosphere / 100;
      const grooveLevel = groove / 100;

      time += 0.016 * speed;

      // Update target heights based on vibes
      if (isPlaying) {
        for (let i = 0; i < barCount; i++) {
          const beatPhase = Math.sin(time * Math.PI * 2 * (bpm / 60) / 4);
          const groove = Math.sin(time * Math.PI * 0.5 + i * 0.1) * grooveLevel;

          // Bass frequencies (lower indices)
          const isBass = i < barCount * 0.2;
          const bassMultiplier = isBass ? 1 + bassBoost : 1;

          // Add randomness based on chaos
          const randomFactor = chaosLevel * (Math.random() - 0.5) * 0.5;

          // Weird modulation
          const weirdMod = Math.sin(time * (1 + weirdness * 3) + i * weirdness) * weirdness * 0.3;

          targetHeights[i] = Math.max(
            0.05,
            Math.min(
              1,
              (baseHeights[i] * 0.3 +
              (0.3 + beatPhase * 0.2) * bassMultiplier +
              groove * 0.2 +
              randomFactor +
              weirdMod +
              energy / 200)
            )
          );
        }
      } else {
        // Idle animation
        for (let i = 0; i < barCount; i++) {
          targetHeights[i] = 0.05 + Math.sin(time * 0.5 + i * 0.1) * 0.03;
        }
      }

      // Smooth interpolation with spring physics
      for (let i = 0; i < barCount; i++) {
        const diff = targetHeights[i] - heights[i];
        velocities[i] += diff * 0.3;
        velocities[i] *= 0.7;
        heights[i] += velocities[i];
      }

      // Draw bars with gradient
      const barWidth = rect.width / barCount;
      const gap = 2;

      for (let i = 0; i < barCount; i++) {
        const x = i * barWidth;
        const height = heights[i] * rect.height * 0.8;
        const y = (rect.height - height) / 2;

        // Create gradient for each bar
        const gradient = ctx.createLinearGradient(x, y + height, x, y);

        // Use station color with atmosphere affecting alpha
        const alpha = 0.4 + atmosphereLevel * 0.4;
        const color = currentStation.color;

        gradient.addColorStop(0, `${color}00`);
        gradient.addColorStop(0.5, `${color}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`);
        gradient.addColorStop(1, `${color}00`);

        ctx.fillStyle = gradient;
        ctx.fillRect(x + gap / 2, y, barWidth - gap, height);

        // Add glow effect for high energy
        if (energy > 60 && heights[i] > 0.5) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 10 * (energy / 100);
          ctx.fillRect(x + gap / 2, y, barWidth - gap, height);
          ctx.shadowBlur = 0;
        }
      }

      // Add center line with glow
      if (isPlaying) {
        const centerY = rect.height / 2;
        ctx.strokeStyle = `${currentStation.color}40`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(rect.width, centerY);
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, vibeSettings, currentStation, advancedSettings, baseHeights]);

  return (
    <motion.div
      className="relative w-full h-32 md:h-48 rounded-xl overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${currentStation.gradient} opacity-50`}
      />

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* Overlay grain */}
      <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E')]" />
    </motion.div>
  );
}
