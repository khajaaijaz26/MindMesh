import Phaser from 'phaser';
import { AudioManager } from '../managers/AudioManager';
import { SaveManager } from '../managers/SaveManager';
import { CONFIG } from '../utils/Config';

export class MenuScene extends Phaser.Scene {
  private audioManager!: AudioManager;
  private audioUnlockPrompt?: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    this.audioManager = this.registry.get('audioManager') as AudioManager;

    const { width, height } = this.cameras.main;
    
    // Background
    this.add.rectangle(0, 0, width, height, 0x6B7FD7).setOrigin(0);

    // Title
    const title = this.add.text(width / 2, height * 0.2, 'MindMesh', {
      fontSize: '64px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const subtitle = this.add.text(width / 2, height * 0.3, 'Block Puzzle', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#E8EAF6',
    }).setOrigin(0.5);

    // High score
    const highScore = SaveManager.getHighScore();
    this.add.text(width / 2, height * 0.4, `High Score: ${highScore}`, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Buttons
    this.createButton(width / 2, height * 0.55, 'Play', () => {
      this.scene.start('PlayScene');
    });

    this.createButton(width / 2, height * 0.65, 'Settings', () => {
      this.scene.start('SettingsScene');
    });

    this.createButton(width / 2, height * 0.75, 'Credits', () => {
      this.scene.start('CreditsScene');
    });

    // Show audio unlock prompt if needed
    if (!this.audioManager.isAudioUnlocked()) {
      this.showAudioUnlockPrompt();
    }

    // Add subtle animations
    this.tweens.add({
      targets: title,
      y: title.y - 10,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createButton(x: number, y: number, text: string, callback: () => void): void {
    const button = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, 200, 50, 0x667EEA, 1)
      .setStrokeStyle(2, 0xffffff);

    const label = this.add.text(0, 0, text, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(0.5);

    button.add([bg, label]);
    button.setSize(200, 50);
    button.setInteractive({ useHandCursor: true });

    button.on('pointerover', () => {
      bg.setFillStyle(0x764BA2);
      this.tweens.add({
        targets: button,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
      });
    });

    button.on('pointerout', () => {
      bg.setFillStyle(0x667EEA);
      this.tweens.add({
        targets: button,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });
    });

    button.on('pointerdown', async () => {
      // Unlock audio on first interaction
      if (!this.audioManager.isAudioUnlocked()) {
        await this.audioManager.unlockAudio();
        this.hideAudioUnlockPrompt();
      }
      
      this.tweens.add({
        targets: button,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 50,
        yoyo: true,
        onComplete: callback,
      });
    });
  }

  private showAudioUnlockPrompt(): void {
    const { width, height } = this.cameras.main;
    
    this.audioUnlockPrompt = this.add.container(width / 2, height * 0.9);
    
    const bg = this.add.rectangle(0, 0, 300, 60, 0x000000, 0.7);
    const icon = this.add.text(-100, 0, '🔊', { fontSize: '24px' }).setOrigin(0.5);
    const text = this.add.text(0, 0, 'Tap anywhere to enable audio', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'Arial, sans-serif',
    }).setOrigin(0.5);

    this.audioUnlockPrompt.add([bg, icon, text]);

    // Pulse animation
    this.tweens.add({
      targets: this.audioUnlockPrompt,
      alpha: 0.7,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });
  }

  private hideAudioUnlockPrompt(): void {
    if (this.audioUnlockPrompt) {
      this.tweens.add({
        targets: this.audioUnlockPrompt,
        alpha: 0,
        duration: 300,
        onComplete: () => {
          this.audioUnlockPrompt?.destroy();
        },
      });
    }
  }
}
