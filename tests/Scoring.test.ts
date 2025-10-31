import { describe, it, expect, beforeEach } from 'vitest';
import { Board } from '../src/entities/Board';
import { Shape } from '../src/entities/Shape';
import { CONFIG } from '../src/utils/Config';

describe('Scoring System', () => {
  let board: Board;

  beforeEach(() => {
    board = new Board(10);
  });

  it('should calculate base score for clearing lines', () => {
    // Fill one row
    for (let c = 0; c < 10; c++) {
      board.placeShape(new Shape([[1]]), 0, c);
    }
    
    const result = board.checkAndClearLines();
    const score = result.totalCleared * CONFIG.SCORE.BASE_CLEAR;
    
    expect(score).toBe(10); // 1 line * 10 points
  });

  it('should handle multiple line clears', () => {
    // Fill two rows
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 10; c++) {
        board.placeShape(new Shape([[1]]), r, c);
      }
    }
    
    const result = board.checkAndClearLines();
    const score = result.totalCleared * CONFIG.SCORE.BASE_CLEAR;
    
    expect(score).toBe(20); // 2 lines * 10 points
  });

  it('should calculate combo multiplier correctly', () => {
    const baseScore = CONFIG.SCORE.BASE_CLEAR;
    const multiplier = CONFIG.SCORE.COMBO_MULTIPLIER;
    
    // Combo 1: no multiplier (1^0 = 1)
    const combo1Score = baseScore * Math.pow(multiplier, 0);
    expect(combo1Score).toBe(10);
    
    // Combo 2: 1.5x multiplier
    const combo2Score = baseScore * Math.pow(multiplier, 1);
    expect(combo2Score).toBe(15);
    
    // Combo 3: 2.25x multiplier
    const combo3Score = baseScore * Math.pow(multiplier, 2);
    expect(combo3Score).toBe(22.5);
  });

  it('should award points for placing shapes', () => {
    const shape = new Shape([[1, 1], [1, 1]]);
    const placed = board.placeShape(shape, 0, 0);
    
    expect(placed).toBe(true);
    
    const score = CONFIG.SCORE.SHAPE_PLACE;
    expect(score).toBe(5);
  });

  it('should handle cross clears (row + column)', () => {
    // Create a cross pattern that fills row 5 and column 5
    for (let i = 0; i < 10; i++) {
      board.placeShape(new Shape([[1]]), 5, i);
      if (i !== 5) {
        board.placeShape(new Shape([[1]]), i, 5);
      }
    }
    
    const result = board.checkAndClearLines();
    
    // Should clear 1 row and 1 column
    expect(result.totalCleared).toBe(2);
    
    const score = result.totalCleared * CONFIG.SCORE.BASE_CLEAR;
    expect(score).toBe(20);
  });
});
