export const CONFIG = {
  // Game dimensions
  GRID_SIZE: 10,
  CELL_SIZE: 40,
  CELL_PADDING: 2,
  
  // Preview shapes
  PREVIEW_COUNT: 3,
  
  // Colors (calm, peaceful palette)
  COLORS: {
    BACKGROUND: '#6B7FD7',
    GRID_BG: '#E8EAF6',
    GRID_LINE: '#C5CAE9',
    TILE: '#5E72E4',
    TILE_PREVIEW: '#9FA8DA',
    UI_PRIMARY: '#667EEA',
    UI_SECONDARY: '#764BA2',
    TEXT_DARK: '#1A202C',
    TEXT_LIGHT: '#FFFFFF',
    CLEAR_HIGHLIGHT: '#FFA726',
  },
  
  // Scoring
  SCORE: {
    BASE_CLEAR: 10,
    COMBO_MULTIPLIER: 1.5,
    SHAPE_PLACE: 5,
  },
  
  // Animation durations (ms)
  ANIMATION: {
    CLEAR_DURATION: 400,
    FADE_DURATION: 300,
    SCALE_DURATION: 200,
  },
  
  // Audio
  AUDIO: {
    DEFAULT_VOLUME: 0.7,
    DEFAULT_MUSIC_VOLUME: 0.6,
    DEFAULT_SFX_VOLUME: 0.8,
    CROSSFADE_DURATION: 1000,
  },
  
  // Storage keys
  STORAGE_KEYS: {
    HIGH_SCORE: 'mindmesh_high_score',
    AUDIO_SETTINGS: 'mindmesh_audio_settings',
    TUTORIAL_COMPLETED: 'mindmesh_tutorial_completed',
  },
};

export type AudioSettings = {
  musicEnabled: boolean;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  selectedTrack: number;
};
