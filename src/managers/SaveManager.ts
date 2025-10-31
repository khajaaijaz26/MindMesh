import { CONFIG, AudioSettings } from '../utils/Config';

export class SaveManager {
  static saveHighScore(score: number): void {
    const currentHigh = this.getHighScore();
    if (score > currentHigh) {
      localStorage.setItem(CONFIG.STORAGE_KEYS.HIGH_SCORE, score.toString());
    }
  }

  static getHighScore(): number {
    const stored = localStorage.getItem(CONFIG.STORAGE_KEYS.HIGH_SCORE);
    return stored ? parseInt(stored, 10) : 0;
  }

  static saveAudioSettings(settings: AudioSettings): void {
    localStorage.setItem(
      CONFIG.STORAGE_KEYS.AUDIO_SETTINGS,
      JSON.stringify(settings)
    );
  }

  static getAudioSettings(): AudioSettings {
    const stored = localStorage.getItem(CONFIG.STORAGE_KEYS.AUDIO_SETTINGS);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return this.getDefaultAudioSettings();
      }
    }
    return this.getDefaultAudioSettings();
  }

  static getDefaultAudioSettings(): AudioSettings {
    return {
      musicEnabled: true,
      masterVolume: CONFIG.AUDIO.DEFAULT_VOLUME,
      musicVolume: CONFIG.AUDIO.DEFAULT_MUSIC_VOLUME,
      sfxVolume: CONFIG.AUDIO.DEFAULT_SFX_VOLUME,
      selectedTrack: 0,
    };
  }

  static saveTutorialCompleted(): void {
    localStorage.setItem(CONFIG.STORAGE_KEYS.TUTORIAL_COMPLETED, 'true');
  }

  static isTutorialCompleted(): boolean {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.TUTORIAL_COMPLETED) === 'true';
  }

  static clearAll(): void {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.HIGH_SCORE);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.AUDIO_SETTINGS);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TUTORIAL_COMPLETED);
  }
}
