'use client';

import { useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';
import { useRadioStore } from '@/store/radio';

interface AudioEngineState {
  synth: Tone.PolySynth | null;
  bassSynth: Tone.MonoSynth | null;
  drums: {
    kick: Tone.MembraneSynth | null;
    snare: Tone.NoiseSynth | null;
    hihat: Tone.MetalSynth | null;
  };
  filter: Tone.Filter | null;
  reverb: Tone.Reverb | null;
  delay: Tone.FeedbackDelay | null;
  compressor: Tone.Compressor | null;
  patterns: Tone.Pattern<string>[] | null;
  isInitialized: boolean;
}

// Scale patterns
const SCALE_PATTERNS: Record<string, number[]> = {
  'Major': [0, 2, 4, 5, 7, 9, 11],
  'Minor': [0, 2, 3, 5, 7, 8, 10],
  'Dorian': [0, 2, 3, 5, 7, 9, 10],
  'Phrygian': [0, 1, 3, 5, 7, 8, 10],
  'Lydian': [0, 2, 4, 6, 7, 9, 11],
  'Mixolydian': [0, 2, 4, 5, 7, 9, 10],
  'Locrian': [0, 1, 3, 5, 6, 8, 10],
  'Harmonic Minor': [0, 2, 3, 5, 7, 8, 11],
  'Melodic Minor': [0, 2, 3, 5, 7, 9, 11],
};

// Key to base note mapping
const KEY_TO_NOTE: Record<string, string> = {
  'C': 'C', 'Cm': 'C', 'D': 'D', 'Dm': 'D',
  'E': 'E', 'Em': 'E', 'F': 'F', 'Fm': 'F',
  'G': 'G', 'Gm': 'G', 'A': 'A', 'Am': 'A',
  'B': 'B', 'Bm': 'B',
};

export function useAudioEngine() {
  const stateRef = useRef<AudioEngineState>({
    synth: null,
    bassSynth: null,
    drums: { kick: null, snare: null, hihat: null },
    filter: null,
    reverb: null,
    delay: null,
    compressor: null,
    patterns: null,
    isInitialized: false,
  });

  const { isPlaying, vibeSettings, advancedSettings } = useRadioStore();

  const initAudio = useCallback(async () => {
    if (stateRef.current.isInitialized) return;

    await Tone.start();

    // Create effects chain
    const compressor = new Tone.Compressor(-20, 4).toDestination();
    const reverb = new Tone.Reverb({ decay: 3, wet: 0.3 }).connect(compressor);
    const delay = new Tone.FeedbackDelay('8n', 0.3).connect(reverb);
    const filter = new Tone.Filter(2000, 'lowpass').connect(delay);

    // Create synths
    const synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.1, decay: 0.3, sustain: 0.4, release: 1 },
    }).connect(filter);
    synth.volume.value = -12;

    const bassSynth = new Tone.MonoSynth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.5, release: 0.5 },
      filterEnvelope: { attack: 0.05, decay: 0.2, sustain: 0.3, release: 0.5, baseFrequency: 200, octaves: 2 },
    }).connect(compressor);
    bassSynth.volume.value = -8;

    // Create drums
    const kick = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 },
    }).connect(compressor);
    kick.volume.value = -6;

    const snare = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 },
    }).connect(compressor);
    snare.volume.value = -12;

    const hihat = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.1, release: 0.01 },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5,
    }).connect(compressor);
    hihat.volume.value = -20;

    stateRef.current = {
      synth,
      bassSynth,
      drums: { kick, snare, hihat },
      filter,
      reverb,
      delay,
      compressor,
      patterns: [],
      isInitialized: true,
    };
  }, []);

  // Start/stop transport
  useEffect(() => {
    if (!stateRef.current.isInitialized) return;

    if (isPlaying) {
      Tone.getTransport().start();
    } else {
      Tone.getTransport().stop();
    }
  }, [isPlaying]);

  // Update BPM
  useEffect(() => {
    Tone.getTransport().bpm.value = advancedSettings.bpm;
  }, [advancedSettings.bpm]);

  // Update effects based on vibes
  useEffect(() => {
    const { filter, reverb, delay, synth, bassSynth } = stateRef.current;
    if (!filter || !reverb || !delay) return;

    // Filter follows energy and atmosphere
    const filterFreq = 200 + (vibeSettings.energy * 20) + (vibeSettings.atmosphere * 15);
    filter.frequency.rampTo(filterFreq, 0.5);

    // Reverb follows atmosphere
    if (reverb.wet) {
      reverb.wet.rampTo(0.1 + vibeSettings.atmosphere / 200, 0.5);
    }

    // Delay follows weird
    if (delay.wet) {
      delay.wet.rampTo(vibeSettings.weird / 300, 0.5);
    }
    delay.feedback.rampTo(Math.min(0.7, vibeSettings.chaos / 150), 0.5);

    // Synth volume follows density
    if (synth) {
      synth.volume.rampTo(-15 + (advancedSettings.density / 10), 0.3);
    }

    // Bass volume follows bass setting
    if (bassSynth) {
      bassSynth.volume.rampTo(-12 + (vibeSettings.bass / 15), 0.3);
    }
  }, [vibeSettings, advancedSettings.density]);

  // Create generative patterns
  useEffect(() => {
    if (!stateRef.current.isInitialized || !isPlaying) return;

    const { synth, bassSynth, drums } = stateRef.current;
    if (!synth || !bassSynth || !drums.kick) return;

    // Clear existing patterns
    Tone.getTransport().cancel();

    const baseNote = KEY_TO_NOTE[advancedSettings.key] || 'C';
    const scaleIntervals = SCALE_PATTERNS[advancedSettings.scale] || SCALE_PATTERNS['Minor'];
    const baseOctave = 3;

    // Generate notes from scale
    const scaleNotes = scaleIntervals.map((interval) => {
      const noteNum = Tone.Frequency(baseNote + baseOctave).toMidi() + interval;
      return Tone.Frequency(noteNum, 'midi').toNote();
    });

    const bassNotes = scaleIntervals.slice(0, 4).map((interval) => {
      const noteNum = Tone.Frequency(baseNote + '2').toMidi() + interval;
      return Tone.Frequency(noteNum, 'midi').toNote();
    });

    // Drum pattern influenced by groove
    const grooveProb = vibeSettings.groove / 100;

    // Kick pattern
    new Tone.Loop((time) => {
      const velocity = 0.7 + Math.random() * 0.3;
      drums.kick?.triggerAttackRelease('C1', '8n', time, velocity);
    }, '4n').start(0);

    // Snare on 2 and 4
    new Tone.Loop((time) => {
      if (Math.random() > 0.2) {
        drums.snare?.triggerAttackRelease('8n', time, 0.5 + Math.random() * 0.3);
      }
    }, '2n').start('4n');

    // Hi-hat pattern with groove influence
    new Tone.Loop((time) => {
      if (Math.random() < 0.3 + grooveProb * 0.5) {
        drums.hihat?.triggerAttackRelease('C6', '32n', time, 0.2 + Math.random() * 0.2);
      }
    }, '8n').start(0);

    // Melodic pattern influenced by weird and energy
    new Tone.Loop((time) => {
      const noteIndex = Math.floor(Math.random() * scaleNotes.length);
      const octaveShift = Math.random() < vibeSettings.weird / 100 ? 12 : 0;
      const note = Tone.Frequency(scaleNotes[noteIndex]).transpose(octaveShift).toNote();

      if (Math.random() < 0.3 + (advancedSettings.density / 200)) {
        synth.triggerAttackRelease(note, '8n', time, 0.3 + Math.random() * 0.2);
      }
    }, '8n').start(0);

    // Bass pattern
    new Tone.Loop((time) => {
      const noteIndex = Math.floor(Math.random() * bassNotes.length);
      if (Math.random() < 0.6 + (vibeSettings.bass / 200)) {
        bassSynth.triggerAttackRelease(bassNotes[noteIndex], '4n', time, 0.6);
      }
    }, '2n').start(0);

    // Ambient pad for atmosphere
    if (vibeSettings.atmosphere > 30) {
      new Tone.Loop((time) => {
        const chord = [
          scaleNotes[0],
          scaleNotes[2],
          scaleNotes[4],
        ].map(n => Tone.Frequency(n).transpose(12).toNote());

        synth.triggerAttackRelease(chord, '2n', time, 0.15 * (vibeSettings.atmosphere / 100));
      }, '1n').start('2n');
    }

    return () => {
      Tone.getTransport().cancel();
    };
  }, [isPlaying, advancedSettings.key, advancedSettings.scale, vibeSettings]);

  const start = useCallback(async () => {
    await initAudio();
    useRadioStore.getState().setPlaying(true);
  }, [initAudio]);

  const stop = useCallback(() => {
    useRadioStore.getState().setPlaying(false);
  }, []);

  return { start, stop, initAudio };
}
