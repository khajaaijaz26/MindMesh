import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SaveManager } from '../src/managers/SaveManager';
import { CONFIG } from '../src/utils/Config';

describe('SaveManager', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Clean up after each test
    localStorage.clear();
  });

  describe('High Score', () => {
    it('should return 0 for initial high score', () => {
      expect(SaveManager.getHighScore()).toBe(0);
    });

    it('should save and retrieve high score', () => {
      SaveManager.saveHighScore(1000);
      expect(SaveManager.getHighScore()).toBe(1000);
    });

    it('should only update high score if new score is higher', () => {
      SaveManager.saveHighScore(1000);
      SaveManager.saveHighScore(500);
      expect(SaveManager.getHighScore()).toBe(1000);
      
      SaveManager.saveHighScore(1500);
      expect(SaveManager.getHighScore()).toBe(1500);
    });
  });

  describe('Audio Settings', () => {
    it('should return default audio settings initially', () => {
      const settings = SaveManager.getAudioSettings();
      
      expect(settings.musicEnabled).toBe(true);
      expect(settings.masterVolume).toBe(CONFIG.AUDIO.DEFAULT_VOLUME);
      expect(settings.musicVolume).toBe(CONFIG.AUDIO.DEFAULT_MUSIC_VOLUME);
      expect(settings.sfxVolume).toBe(CONFIG.AUDIO.DEFAULT_SFX_VOLUME);
      expect(settings.selectedTrack).toBe(0);
    });

    it('should save and retrieve audio settings', () => {
      const newSettings = {
        musicEnabled: false,
        masterVolume: 0.5,
        musicVolume: 0.3,
        sfxVolume: 0.8,
        selectedTrack: 2,
      };
      
      SaveManager.saveAudioSettings(newSettings);
      const retrieved = SaveManager.getAudioSettings();
      
      expect(retrieved).toEqual(newSettings);
    });

    it('should persist audio settings to localStorage', () => {
      const newSettings = {
        musicEnabled: false,
        masterVolume: 0.5,
        musicVolume: 0.3,
        sfxVolume: 0.8,
        selectedTrack: 1,
      };
      
      SaveManager.saveAudioSettings(newSettings);
      
      // Check localStorage directly
      const stored = localStorage.getItem(CONFIG.STORAGE_KEYS.AUDIO_SETTINGS);
      expect(stored).toBeTruthy();
      
      const parsed = JSON.parse(stored!);
      expect(parsed).toEqual(newSettings);
    });

    it('should handle corrupted audio settings gracefully', () => {
      // Set invalid JSON
      localStorage.setItem(CONFIG.STORAGE_KEYS.AUDIO_SETTINGS, 'invalid json');
      
      const settings = SaveManager.getAudioSettings();
      
      // Should return defaults
      expect(settings).toEqual(SaveManager.getDefaultAudioSettings());
    });
  });

  describe('Tutorial', () => {
    it('should return false for tutorial completion initially', () => {
      expect(SaveManager.isTutorialCompleted()).toBe(false);
    });

    it('should save and retrieve tutorial completion', () => {
      SaveManager.saveTutorialCompleted();
      expect(SaveManager.isTutorialCompleted()).toBe(true);
    });
  });

  describe('Clear All', () => {
    it('should clear all saved data', () => {
      SaveManager.saveHighScore(1000);
      SaveManager.saveAudioSettings({
        musicEnabled: false,
        masterVolume: 0.5,
        musicVolume: 0.3,
        sfxVolume: 0.8,
        selectedTrack: 1,
      });
      SaveManager.saveTutorialCompleted();
      
      SaveManager.clearAll();
      
      expect(SaveManager.getHighScore()).toBe(0);
      expect(SaveManager.getAudioSettings()).toEqual(SaveManager.getDefaultAudioSettings());
      expect(SaveManager.isTutorialCompleted()).toBe(false);
    });
  });
});
