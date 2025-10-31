import Phaser from 'phaser';
import { AudioManager } from '../managers/AudioManager';

export class BootScene extends Phaser.Scene {
  private audioManager!: AudioManager;

  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Show loading text
    const { width, height } = this.cameras.main;
    const loadingText = this.add.text(width / 2, height / 2, 'Loading...', {
      fontSize: '24px',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Initialize audio manager
    this.audioManager = new AudioManager(this);
    this.registry.set('audioManager', this.audioManager);

    // Preload audio
    this.audioManager.preload();

    // Load progress
    this.load.on('progress', (value: number) => {
      loadingText.setText(`Loading... ${Math.floor(value * 100)}%`);
    });

    this.load.on('complete', () => {
      loadingText.destroy();
    });
  }

  create(): void {
    // Transition to menu
    this.scene.start('MenuScene');
  }
}
