import Phaser from 'phaser';
import { Board } from '../entities/Board';
import { Shape } from '../entities/Shape';
import { AudioManager } from '../managers/AudioManager';
import { SaveManager } from '../managers/SaveManager';
import { CONFIG } from '../utils/Config';

export class PlayScene extends Phaser.Scene {
  private board!: Board;
  private audioManager!: AudioManager;
  private score = 0;
  private combo = 0;
  private shapes: Shape[] = [];
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private gridTiles: Phaser.GameObjects.Rectangle[][] = [];
  private shapePreviewContainers: Phaser.GameObjects.Container[] = [];
  private draggedShape?: Shape;
  private draggedShapeIndex?: number;
  private draggedShapeGraphics?: Phaser.GameObjects.Container;
  private scoreText!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private gridOffsetX = 0;
  private gridOffsetY = 0;
  private showTutorial = false;

  constructor() {
    super({ key: 'PlayScene' });
  }

  create(): void {
    this.audioManager = this.registry.get('audioManager') as AudioManager;
    
    const { width, height } = this.cameras.main;

    // Background
    this.add.rectangle(0, 0, width, height, 0x6B7FD7).setOrigin(0);

    // Initialize board
    this.board = new Board();
    
    // Calculate grid position (centered)
    const gridSize = CONFIG.GRID_SIZE * (CONFIG.CELL_SIZE + CONFIG.CELL_PADDING);
    this.gridOffsetX = (width - gridSize) / 2;
    this.gridOffsetY = 100;

    // Create UI
    this.createUI();
    
    // Create grid
    this.createGrid();
    
    // Generate initial shapes
    this.generateShapes();

    // Start music
    if (this.audioManager.getSettings().musicEnabled) {
      this.audioManager.playMusic();
    }

    // Show tutorial if first time
    if (!SaveManager.isTutorialCompleted()) {
      this.showTutorial = true;
      this.time.delayedCall(500, () => this.createTutorialOverlay());
    }
  }

  private createUI(): void {
    const { width, height } = this.cameras.main;

    // Score
    this.add.text(20, 20, 'Score:', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    });
    
    this.scoreText = this.add.text(20, 45, '0', {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    });

    // High Score
    this.add.text(width - 20, 20, 'Best:', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(1, 0);
    
    this.highScoreText = this.add.text(width - 20, 45, SaveManager.getHighScore().toString(), {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(1, 0);

    // Combo
    this.comboText = this.add.text(width / 2, 50, '', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFA726',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Menu button
    this.createButton(width / 2, height - 40, 'Menu', () => {
      this.audioManager.stopMusic();
      this.scene.start('MenuScene');
    }, 120, 35);
  }

  private createGrid(): void {
    const cellSize = CONFIG.CELL_SIZE;
    const padding = CONFIG.CELL_PADDING;

    // Create grid tiles
    for (let r = 0; r < CONFIG.GRID_SIZE; r++) {
      this.gridTiles[r] = [];
      for (let c = 0; c < CONFIG.GRID_SIZE; c++) {
        const x = this.gridOffsetX + c * (cellSize + padding);
        const y = this.gridOffsetY + r * (cellSize + padding);
        
        const tile = this.add.rectangle(x, y, cellSize, cellSize, 0xE8EAF6)
          .setOrigin(0)
          .setStrokeStyle(1, 0xC5CAE9);
        
        this.gridTiles[r][c] = tile;
      }
    }

    // Make grid interactive
    const gridSize = CONFIG.GRID_SIZE * (cellSize + padding);
    const gridZone = this.add.zone(this.gridOffsetX, this.gridOffsetY, gridSize, gridSize)
      .setOrigin(0)
      .setInteractive({ dropZone: true });

    gridZone.on('drop', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      this.handleDrop(gameObject as Phaser.GameObjects.Container);
    });
  }

  private generateShapes(): void {
    this.shapes = [];
    for (let i = 0; i < CONFIG.PREVIEW_COUNT; i++) {
      this.shapes.push(Shape.getRandomShape());
    }
    this.updateShapePreviews();
  }

  private updateShapePreviews(): void {
    // Clear old previews
    this.shapePreviewContainers.forEach(c => c.destroy());
    this.shapePreviewContainers = [];

    const { width, height } = this.cameras.main;
    const previewY = height - 150;
    const spacing = width / (CONFIG.PREVIEW_COUNT + 1);

    this.shapes.forEach((shape, index) => {
      if (shape) {
        const x = spacing * (index + 1);
        const container = this.createShapePreview(shape, x, previewY, index);
        this.shapePreviewContainers.push(container);
      }
    });
  }

  private createShapePreview(shape: Shape, x: number, y: number, index: number): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const cellSize = CONFIG.CELL_SIZE * 0.8;

    // Draw shape
    for (let r = 0; r < shape.getHeight(); r++) {
      for (let c = 0; c < shape.getWidth(); c++) {
        if (shape.definition[r][c] === 1) {
          const block = this.add.rectangle(
            c * cellSize - (shape.getWidth() * cellSize) / 2 + cellSize / 2,
            r * cellSize - (shape.getHeight() * cellSize) / 2 + cellSize / 2,
            cellSize - 2,
            cellSize - 2,
            parseInt(CONFIG.COLORS.TILE.replace('#', '0x'))
          );
          container.add(block);
        }
      }
    }

    container.setSize(shape.getWidth() * cellSize, shape.getHeight() * cellSize);
    container.setInteractive({ useHandCursor: true, draggable: true });
    container.setData('shapeIndex', index);
    container.setData('shape', shape);

    // Drag events
    container.on('dragstart', () => {
      this.startDrag(index);
    });

    container.on('drag', (pointer: Phaser.Input.Pointer) => {
      if (this.draggedShapeGraphics) {
        this.draggedShapeGraphics.x = pointer.x;
        this.draggedShapeGraphics.y = pointer.y;
        this.updateDragPreview(pointer);
      }
    });

    container.on('dragend', () => {
      this.endDrag();
    });

    return container;
  }

  private startDrag(shapeIndex: number): void {
    this.draggedShapeIndex = shapeIndex;
    this.draggedShape = this.shapes[shapeIndex];
    
    if (this.draggedShape) {
      // Create dragged shape graphics
      const cellSize = CONFIG.CELL_SIZE;
      this.draggedShapeGraphics = this.add.container(0, 0);
      
      for (let r = 0; r < this.draggedShape.getHeight(); r++) {
        for (let c = 0; c < this.draggedShape.getWidth(); c++) {
          if (this.draggedShape.definition[r][c] === 1) {
            const block = this.add.rectangle(
              c * cellSize - (this.draggedShape.getWidth() * cellSize) / 2 + cellSize / 2,
              r * cellSize - (this.draggedShape.getHeight() * cellSize) / 2 + cellSize / 2,
              cellSize - 2,
              cellSize - 2,
              parseInt(CONFIG.COLORS.TILE_PREVIEW.replace('#', '0x')),
              0.8
            );
            this.draggedShapeGraphics.add(block);
          }
        }
      }
      
      this.draggedShapeGraphics.setDepth(100);
    }
  }

  private updateDragPreview(pointer: Phaser.Input.Pointer): void {
    if (!this.draggedShape) return;

    // Calculate grid position
    const gridX = pointer.x - this.gridOffsetX;
    const gridY = pointer.y - this.gridOffsetY;
    const cellSize = CONFIG.CELL_SIZE + CONFIG.CELL_PADDING;
    
    const col = Math.floor(gridX / cellSize);
    const row = Math.floor(gridY / cellSize);

    // Highlight valid placement
    this.clearHighlights();
    
    if (this.board.canPlaceShape(this.draggedShape, row, col)) {
      this.highlightPlacement(row, col, this.draggedShape, 0x4CAF50, 0.3);
    } else {
      this.highlightPlacement(row, col, this.draggedShape, 0xFF5252, 0.3);
    }
  }

  private highlightPlacement(row: number, col: number, shape: Shape, color: number, alpha: number): void {
    for (let r = 0; r < shape.getHeight(); r++) {
      for (let c = 0; c < shape.getWidth(); c++) {
        if (shape.definition[r][c] === 1) {
          const gridRow = row + r;
          const gridCol = col + c;
          if (gridRow >= 0 && gridRow < CONFIG.GRID_SIZE && gridCol >= 0 && gridCol < CONFIG.GRID_SIZE) {
            this.gridTiles[gridRow][gridCol].setFillStyle(color, alpha);
          }
        }
      }
    }
  }

  private clearHighlights(): void {
    for (let r = 0; r < CONFIG.GRID_SIZE; r++) {
      for (let c = 0; c < CONFIG.GRID_SIZE; c++) {
        const isFilled = this.board.getCell(r, c) !== 0;
        this.gridTiles[r][c].setFillStyle(
          isFilled ? parseInt(CONFIG.COLORS.TILE.replace('#', '0x')) : 0xE8EAF6,
          1
        );
      }
    }
  }

  private handleDrop(container: Phaser.GameObjects.Container): void {
    if (this.draggedShape === undefined || this.draggedShapeIndex === undefined) return;

    const pointer = this.input.activePointer;
    const gridX = pointer.x - this.gridOffsetX;
    const gridY = pointer.y - this.gridOffsetY;
    const cellSize = CONFIG.CELL_SIZE + CONFIG.CELL_PADDING;
    
    const col = Math.floor(gridX / cellSize);
    const row = Math.floor(gridY / cellSize);

    if (this.board.placeShape(this.draggedShape, row, col)) {
      // Place successful
      this.score += CONFIG.SCORE.SHAPE_PLACE;
      
      // Remove shape from preview
      this.shapes[this.draggedShapeIndex] = null as any;
      
      // Check for clears
      const cleared = this.board.checkAndClearLines();
      
      if (cleared.totalCleared > 0) {
        this.combo++;
        const comboMultiplier = Math.pow(CONFIG.SCORE.COMBO_MULTIPLIER, this.combo - 1);
        const clearScore = cleared.totalCleared * CONFIG.SCORE.BASE_CLEAR * comboMultiplier;
        this.score += Math.floor(clearScore);
        
        this.showComboText();
        this.animateClear(cleared);
      } else {
        this.combo = 0;
      }
      
      this.updateScore();
      this.updateGrid();
      
      // Check if all shapes used
      if (this.shapes.every(s => s === null)) {
        this.generateShapes();
      }
      
      // Check game over
      if (!this.board.canPlaceAnyShape(this.shapes.filter(s => s !== null))) {
        this.gameOver();
      }
    }
    
    this.endDrag();
  }

  private endDrag(): void {
    if (this.draggedShapeGraphics) {
      this.draggedShapeGraphics.destroy();
      this.draggedShapeGraphics = undefined;
    }
    this.draggedShape = undefined;
    this.draggedShapeIndex = undefined;
    this.clearHighlights();
    this.updateGrid();
  }

  private updateGrid(): void {
    for (let r = 0; r < CONFIG.GRID_SIZE; r++) {
      for (let c = 0; c < CONFIG.GRID_SIZE; c++) {
        const isFilled = this.board.getCell(r, c) !== 0;
        this.gridTiles[r][c].setFillStyle(
          isFilled ? parseInt(CONFIG.COLORS.TILE.replace('#', '0x')) : 0xE8EAF6,
          1
        );
      }
    }
  }

  private animateClear(cleared: { rows: number[]; cols: number[] }): void {
    const tilesToAnimate: Phaser.GameObjects.Rectangle[] = [];
    
    cleared.rows.forEach(row => {
      for (let c = 0; c < CONFIG.GRID_SIZE; c++) {
        tilesToAnimate.push(this.gridTiles[row][c]);
      }
    });
    
    cleared.cols.forEach(col => {
      for (let r = 0; r < CONFIG.GRID_SIZE; r++) {
        if (!cleared.rows.includes(r)) {
          tilesToAnimate.push(this.gridTiles[r][col]);
        }
      }
    });

    tilesToAnimate.forEach(tile => {
      this.tweens.add({
        targets: tile,
        scaleX: 0.8,
        scaleY: 0.8,
        alpha: 0.5,
        duration: CONFIG.ANIMATION.CLEAR_DURATION / 2,
        yoyo: true,
        ease: 'Cubic.easeInOut',
      });
    });
  }

  private updateScore(): void {
    this.scoreText.setText(this.score.toString());
    
    const highScore = SaveManager.getHighScore();
    if (this.score > highScore) {
      SaveManager.saveHighScore(this.score);
      this.highScoreText.setText(this.score.toString());
    }
  }

  private showComboText(): void {
    if (this.combo > 1) {
      this.comboText.setText(`COMBO x${this.combo}!`);
      this.comboText.setAlpha(1);
      
      this.tweens.add({
        targets: this.comboText,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 200,
        yoyo: true,
        ease: 'Back.easeOut',
      });
      
      this.time.delayedCall(2000, () => {
        this.tweens.add({
          targets: this.comboText,
          alpha: 0,
          duration: 300,
        });
      });
    }
  }

  private gameOver(): void {
    const { width, height } = this.cameras.main;
    
    // Game over overlay
    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.7).setOrigin(0);
    
    this.add.text(width / 2, height / 2 - 80, 'Game Over', {
      fontSize: '48px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    
    this.add.text(width / 2, height / 2 - 20, `Score: ${this.score}`, {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(0.5);
    
    const highScore = SaveManager.getHighScore();
    this.add.text(width / 2, height / 2 + 20, `Best: ${highScore}`, {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#FFA726',
    }).setOrigin(0.5);

    this.createButton(width / 2, height / 2 + 80, 'Play Again', () => {
      this.scene.restart();
    });

    this.createButton(width / 2, height / 2 + 140, 'Menu', () => {
      this.audioManager.stopMusic();
      this.scene.start('MenuScene');
    });
  }

  private createTutorialOverlay(): void {
    const { width, height } = this.cameras.main;
    
    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.8).setOrigin(0);
    
    const container = this.add.container(width / 2, height / 2);
    
    const bg = this.add.rectangle(0, 0, width * 0.8, height * 0.6, 0x667EEA)
      .setStrokeStyle(4, 0xffffff);
    
    const title = this.add.text(0, -120, 'How to Play', {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    
    const instructions = [
      '1. Drag shapes onto the 10x10 grid',
      '2. Fill complete rows or columns to clear them',
      '3. Chain clears for combo bonuses',
      '4. Game ends when no shapes can be placed',
      '',
      'Tip: Plan ahead and save space!',
    ];
    
    const text = this.add.text(0, 0, instructions.join('\n'), {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      align: 'center',
      lineSpacing: 8,
    }).setOrigin(0.5);
    
    container.add([bg, title, text]);
    
    this.createButton(width / 2, height / 2 + 140, 'Got It!', () => {
      SaveManager.saveTutorialCompleted();
      overlay.destroy();
      container.destroy();
    });
  }

  private createButton(x: number, y: number, text: string, callback: () => void, w = 200, h = 50): void {
    const button = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, w, h, 0x667EEA, 1)
      .setStrokeStyle(2, 0xffffff);

    const label = this.add.text(0, 0, text, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
    }).setOrigin(0.5);

    button.add([bg, label]);
    button.setSize(w, h);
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
