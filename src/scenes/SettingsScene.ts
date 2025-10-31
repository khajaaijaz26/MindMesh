import Phaser from 'phaser';
import { AudioManager } from '../managers/AudioManager';
import { SaveManager } from '../managers/SaveManager';
import { CONFIG } from '../utils/Config';

export class SettingsScene extends Phaser.Scene {
  private audioManager!: AudioManager;

  constructor() {
    super({ key: 'SettingsScene' });
  }

  create(): void {
    this.audioManager = this.registry.get('audioManager') as AudioManager;
    const { width, height } = this.cameras.main;

    // Background
    this.add.rectangle(0, 0, width, height, 0x6B7FD7).setOrigin(0);

    // Title
    this.add.text(width / 2, 60, 'Settings', {
      fontSize: '36px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const settings = this.audioManager.getSettings();
    let yPos = 120;

    // Master Volume
    yPos = this.createSlider(
      width / 2,
      yPos,
      'Master Volume',
      settings.masterVolume,
      (value) => this.audioManager.setMasterVolume(value)
    );

    // Music Toggle
    yPos = this.createToggle(
      width / 2,
      yPos + 40,
      'Music',
      settings.musicEnabled,
      (enabled) => this.audioManager.setMusicEnabled(enabled)
    );

    // Music Volume
    yPos = this.createSlider(
      width / 2,
      yPos + 40,
      'Music Volume',
      settings.musicVolume,
      (value) => this.audioManager.setMusicVolume(value)
    );

    // SFX Volume
    yPos = this.createSlider(
      width / 2,
      yPos + 40,
      'SFX Volume',
      settings.sfxVolume,
      (value) => this.audioManager.setSFXVolume(value)
    );

    // Music Track Selection
    yPos = this.createTrackSelector(width / 2, yPos + 60);

    // Back button
    this.createButton(width / 2, height - 80, 'Back', () => {
      this.scene.start('MenuScene');
    });
  }

  private createSlider(
    x: number,
    y: number,
    label: string,
    initialValue: number,
    onChange: (value: number) => void
  ): number {
    this.add.text(x - 150, y, label, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    });

    const sliderWidth = 200;
    const sliderHeight = 8;

    // Slider background
    const sliderBg = this.add.rectangle(x + 50, y, sliderWidth, sliderHeight, 0xffffff, 0.3);
    
    // Slider fill
    const sliderFill = this.add.rectangle(
      x + 50 - sliderWidth / 2,
      y,
      sliderWidth * initialValue,
      sliderHeight,
      0xffffff,
      1
    ).setOrigin(0, 0.5);

    // Slider handle
    const handle = this.add.circle(
      x + 50 - sliderWidth / 2 + sliderWidth * initialValue,
      y,
      12,
      0xffffff
    ).setInteractive({ useHandCursor: true, draggable: true });

    // Value text
    const valueText = this.add.text(x + 160, y, `${Math.round(initialValue * 100)}`, {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Drag handler
    handle.on('drag', (pointer: Phaser.Input.Pointer) => {
      const localX = pointer.x - (x + 50 - sliderWidth / 2);
      const clampedX = Phaser.Math.Clamp(localX, 0, sliderWidth);
      const value = clampedX / sliderWidth;

      handle.x = x + 50 - sliderWidth / 2 + clampedX;
      sliderFill.width = clampedX;
      valueText.setText(`${Math.round(value * 100)}`);
      onChange(value);
    });

    return y;
  }

  private createToggle(
    x: number,
    y: number,
    label: string,
    initialValue: boolean,
    onChange: (value: boolean) => void
  ): number {
    this.add.text(x - 150, y, label, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    });

    const toggleWidth = 60;
    const toggleHeight = 30;
    
    const bg = this.add.rectangle(x + 100, y, toggleWidth, toggleHeight, initialValue ? 0x4CAF50 : 0x666666)
      .setInteractive({ useHandCursor: true });
    
    const handle = this.add.circle(
      x + 100 + (initialValue ? 15 : -15),
      y,
      12,
      0xffffff
    );

    const container = this.add.container(0, 0, [bg, handle]);

    bg.on('pointerdown', () => {
      const newValue = !initialValue;
      initialValue = newValue;
      
      bg.setFillStyle(newValue ? 0x4CAF50 : 0x666666);
      
      this.tweens.add({
        targets: handle,
        x: x + 100 + (newValue ? 15 : -15),
        duration: 200,
        ease: 'Cubic.easeOut',
      });
      
      onChange(newValue);
    });

    return y;
  }

  private createTrackSelector(x: number, y: number): number {
    this.add.text(x, y, 'Music Track', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(0.5);

    const tracks = this.audioManager.getMusicTracks();
    const currentTrack = this.audioManager.getCurrentTrackIndex();

    tracks.forEach((track, index) => {
      const button = this.add.container(x, y + 30 + index * 40);
      
      const isSelected = index === currentTrack;
      const bg = this.add.rectangle(0, 0, 250, 35, isSelected ? 0x764BA2 : 0x667EEA, 1)
        .setStrokeStyle(2, 0xffffff);
      
      const label = this.add.text(0, 0, track.name, {
        fontSize: '16px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff',
      }).setOrigin(0.5);

      button.add([bg, label]);
      button.setSize(250, 35);
      button.setInteractive({ useHandCursor: true });

      button.on('pointerdown', () => {
        this.audioManager.playMusic(index);
        this.scene.restart();
      });
    });

    // No music option
    const noMusicY = y + 30 + tracks.length * 40;
    const noMusicButton = this.add.container(x, noMusicY);
    const bg = this.add.rectangle(0, 0, 250, 35, 0x667EEA, 1)
      .setStrokeStyle(2, 0xffffff);
    const label = this.add.text(0, 0, 'No Music', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(0.5);

    noMusicButton.add([bg, label]);
    noMusicButton.setSize(250, 35);
    noMusicButton.setInteractive({ useHandCursor: true });

    noMusicButton.on('pointerdown', () => {
      this.audioManager.setMusicEnabled(false);
      this.scene.restart();
    });

    return noMusicY;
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
    });

    button.on('pointerout', () => {
      bg.setFillStyle(0x667EEA);
    });

    button.on('pointerdown', () => {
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
}
