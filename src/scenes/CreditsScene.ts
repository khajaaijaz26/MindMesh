import Phaser from 'phaser';

export class CreditsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CreditsScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Background
    this.add.rectangle(0, 0, width, height, 0x6B7FD7).setOrigin(0);

    // Title
    this.add.text(width / 2, 60, 'Credits', {
      fontSize: '36px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Credits content
    const credits = [
      '',
      'MindMesh Block Puzzle',
      'Version 0.1.0',
      '',
      'Built with:',
      'Phaser 3 - Game Engine',
      'TypeScript - Programming Language',
      'Vite - Build Tool',
      '',
      'Music:',
      'All music tracks are procedurally',
      'generated using Web Audio API',
      'Licensed under MIT License',
      '',
      'Graphics:',
      'All assets are procedurally generated',
      'Licensed under MIT License',
      '',
      'Development:',
      'Autonomous Agent Project',
      '',
      'License:',
      'MIT License',
      'See LICENSE file for details',
      '',
      'Source Code:',
      'github.com/khajaaijaz26/MindMesh',
    ];

    const scrollText = this.add.text(width / 2, 140, credits.join('\n'), {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      align: 'center',
      lineSpacing: 8,
    }).setOrigin(0.5, 0);

    // Make text scrollable
    const scrollZone = this.add.zone(0, 140, width, height - 240).setOrigin(0);
    scrollZone.setInteractive();

    let isDragging = false;
    let startY = 0;

    scrollZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      isDragging = true;
      startY = pointer.y - scrollText.y;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (isDragging) {
        const newY = pointer.y - startY;
        const maxScroll = Math.max(0, scrollText.height - (height - 240));
        scrollText.y = Phaser.Math.Clamp(newY, 140 - maxScroll, 140);
      }
    });

    this.input.on('pointerup', () => {
      isDragging = false;
    });

    // Add mouse wheel support
    this.input.on('wheel', (pointer: Phaser.Input.Pointer, gameObjects: Phaser.GameObjects.GameObject[], deltaX: number, deltaY: number) => {
      const maxScroll = Math.max(0, scrollText.height - (height - 240));
      scrollText.y = Phaser.Math.Clamp(scrollText.y - deltaY * 0.5, 140 - maxScroll, 140);
    });

    // Back button
    this.createButton(width / 2, height - 60, 'Back', () => {
      this.scene.start('MenuScene');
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
