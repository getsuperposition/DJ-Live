import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Station {
  id: string;
  name: string;
  description: string;
  genre: string;
  defaultBpm: number;
  defaultKey: string;
  color: string;
  gradient: string;
}

export interface VibeSettings {
  energy: number;
  weird: number;
  bass: number;
  atmosphere: number;
  groove: number;
  chaos: number;
}

export interface AdvancedSettings {
  bpm: number;
  key: string;
  scale: string;
  swing: number;
  density: number;
}

export interface SavedMoment {
  id: string;
  name: string;
  timestamp: number;
  stationId: string;
  vibeSettings: VibeSettings;
  advancedSettings: AdvancedSettings;
}

export const STATIONS: Station[] = [
  {
    id: 'lo-fi-haze',
    name: 'Lo-Fi Haze',
    description: 'Dusty beats & warm textures',
    genre: 'Lo-Fi / Chillhop',
    defaultBpm: 85,
    defaultKey: 'Dm',
    color: '#f97316',
    gradient: 'from-orange-500/20 via-amber-600/10 to-transparent',
  },
  {
    id: 'deep-space',
    name: 'Deep Space',
    description: 'Hypnotic minimal techno',
    genre: 'Minimal / Deep Techno',
    defaultBpm: 124,
    defaultKey: 'Am',
    color: '#8b5cf6',
    gradient: 'from-violet-500/20 via-purple-600/10 to-transparent',
  },
  {
    id: 'warehouse-heat',
    name: 'Warehouse Heat',
    description: 'Raw industrial & acid',
    genre: 'Industrial Techno',
    defaultBpm: 138,
    defaultKey: 'Fm',
    color: '#ef4444',
    gradient: 'from-red-500/20 via-rose-600/10 to-transparent',
  },
  {
    id: 'liquid-dreams',
    name: 'Liquid Dreams',
    description: 'Atmospheric drum & bass',
    genre: 'Liquid DnB',
    defaultBpm: 174,
    defaultKey: 'Cm',
    color: '#06b6d4',
    gradient: 'from-cyan-500/20 via-teal-600/10 to-transparent',
  },
  {
    id: 'sunset-garage',
    name: 'Sunset Garage',
    description: '2-step & UK vibes',
    genre: 'UK Garage',
    defaultBpm: 130,
    defaultKey: 'Gm',
    color: '#f59e0b',
    gradient: 'from-amber-500/20 via-yellow-600/10 to-transparent',
  },
  {
    id: 'void-ambient',
    name: 'Void Ambient',
    description: 'Floating textures & drones',
    genre: 'Dark Ambient',
    defaultBpm: 60,
    defaultKey: 'Bm',
    color: '#64748b',
    gradient: 'from-slate-500/20 via-gray-600/10 to-transparent',
  },
  {
    id: 'neo-breaks',
    name: 'Neo Breaks',
    description: 'Chopped rhythms & glitch',
    genre: 'Breakbeat / IDM',
    defaultBpm: 140,
    defaultKey: 'Em',
    color: '#22c55e',
    gradient: 'from-green-500/20 via-emerald-600/10 to-transparent',
  },
  {
    id: 'acid-machine',
    name: 'Acid Machine',
    description: '303 squelch & hypnosis',
    genre: 'Acid House',
    defaultBpm: 126,
    defaultKey: 'Am',
    color: '#eab308',
    gradient: 'from-yellow-500/20 via-lime-600/10 to-transparent',
  },
];

export const KEYS = ['C', 'Cm', 'D', 'Dm', 'E', 'Em', 'F', 'Fm', 'G', 'Gm', 'A', 'Am', 'B', 'Bm'];
export const SCALES = ['Major', 'Minor', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Locrian', 'Harmonic Minor', 'Melodic Minor'];

interface RadioState {
  // Playback state
  isPlaying: boolean;
  currentStation: Station;
  isOnAir: boolean;

  // Vibe settings (simple controls)
  vibeSettings: VibeSettings;

  // Advanced settings
  advancedSettings: AdvancedSettings;
  showAdvanced: boolean;

  // Saved moments
  savedMoments: SavedMoment[];

  // UI state
  visualizerIntensity: number;
  autoMix: boolean;
  mixPhase: number; // 0-100 representing position in a "mix cycle"

  // Actions
  setPlaying: (playing: boolean) => void;
  setStation: (station: Station) => void;
  setVibeParam: (param: keyof VibeSettings, value: number) => void;
  setAdvancedParam: <K extends keyof AdvancedSettings>(param: K, value: AdvancedSettings[K]) => void;
  toggleAdvanced: () => void;
  saveMoment: (name: string) => void;
  loadMoment: (moment: SavedMoment) => void;
  deleteMoment: (id: string) => void;
  toggleAutoMix: () => void;
  advanceMixPhase: () => void;
  randomizeVibes: () => void;
}

const DEFAULT_VIBE: VibeSettings = {
  energy: 50,
  weird: 20,
  bass: 60,
  atmosphere: 40,
  groove: 70,
  chaos: 10,
};

const getDefaultAdvanced = (station: Station): AdvancedSettings => ({
  bpm: station.defaultBpm,
  key: station.defaultKey,
  scale: 'Minor',
  swing: 0,
  density: 50,
});

export const useRadioStore = create<RadioState>()(
  persist(
    (set, get) => ({
      isPlaying: false,
      currentStation: STATIONS[0],
      isOnAir: true,

      vibeSettings: DEFAULT_VIBE,

      advancedSettings: getDefaultAdvanced(STATIONS[0]),
      showAdvanced: false,

      savedMoments: [],

      visualizerIntensity: 50,
      autoMix: true,
      mixPhase: 0,

      setPlaying: (playing) => set({ isPlaying: playing }),

      setStation: (station) => set({
        currentStation: station,
        advancedSettings: getDefaultAdvanced(station),
      }),

      setVibeParam: (param, value) => set((state) => ({
        vibeSettings: { ...state.vibeSettings, [param]: value },
        visualizerIntensity: calculateVisualizerIntensity({ ...state.vibeSettings, [param]: value }),
      })),

      setAdvancedParam: (param, value) => set((state) => ({
        advancedSettings: { ...state.advancedSettings, [param]: value },
      })),

      toggleAdvanced: () => set((state) => ({ showAdvanced: !state.showAdvanced })),

      saveMoment: (name) => {
        const state = get();
        const moment: SavedMoment = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          name,
          timestamp: Date.now(),
          stationId: state.currentStation.id,
          vibeSettings: { ...state.vibeSettings },
          advancedSettings: { ...state.advancedSettings },
        };
        set((state) => ({ savedMoments: [...state.savedMoments, moment] }));
      },

      loadMoment: (moment) => {
        const station = STATIONS.find((s) => s.id === moment.stationId) || STATIONS[0];
        set({
          currentStation: station,
          vibeSettings: moment.vibeSettings,
          advancedSettings: moment.advancedSettings,
        });
      },

      deleteMoment: (id) => set((state) => ({
        savedMoments: state.savedMoments.filter((m) => m.id !== id),
      })),

      toggleAutoMix: () => set((state) => ({ autoMix: !state.autoMix })),

      advanceMixPhase: () => set((state) => ({
        mixPhase: (state.mixPhase + 1) % 100,
      })),

      randomizeVibes: () => {
        const randomVibe = (): number => Math.floor(Math.random() * 80) + 10;
        set({
          vibeSettings: {
            energy: randomVibe(),
            weird: randomVibe(),
            bass: randomVibe(),
            atmosphere: randomVibe(),
            groove: randomVibe(),
            chaos: randomVibe(),
          },
        });
      },
    }),
    {
      name: 'dj-live-storage',
      partialize: (state) => ({
        savedMoments: state.savedMoments,
        currentStation: state.currentStation,
      }),
    }
  )
);

function calculateVisualizerIntensity(vibes: VibeSettings): number {
  return Math.round((vibes.energy * 0.3 + vibes.bass * 0.3 + vibes.groove * 0.2 + vibes.chaos * 0.2));
}
