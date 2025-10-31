import { describe, it, expect, beforeEach } from 'vitest';
import { Board } from '../src/entities/Board';
import { Shape } from '../src/entities/Shape';

describe('Board', () => {
  let board: Board;

  beforeEach(() => {
    board = new Board(10);
  });

  it('should create an empty board', () => {
    expect(board.size).toBe(10);
    expect(board.getCellCount()).toBe(0);
  });

  it('should place a shape on the board', () => {
    const shape = new Shape([[1, 1], [1, 1]]);
    const placed = board.placeShape(shape, 0, 0);
    
    expect(placed).toBe(true);
    expect(board.getCellCount()).toBe(4);
  });

  it('should not place overlapping shapes', () => {
    const shape1 = new Shape([[1, 1]]);
    const shape2 = new Shape([[1, 1]]);
    
    board.placeShape(shape1, 0, 0);
    const placed = board.placeShape(shape2, 0, 0);
    
    expect(placed).toBe(false);
    expect(board.getCellCount()).toBe(2);
  });

  it('should not place shapes outside bounds', () => {
    const shape = new Shape([[1, 1], [1, 1]]);
    const placed = board.placeShape(shape, 9, 9);
    
    expect(placed).toBe(false);
  });

  it('should detect and clear full rows', () => {
    // Fill a complete row
    for (let c = 0; c < 10; c++) {
      const shape = new Shape([[1]]);
      board.placeShape(shape, 0, c);
    }
    
    const result = board.checkAndClearLines();
    
    expect(result.rows.length).toBe(1);
    expect(result.rows[0]).toBe(0);
    expect(board.getCellCount()).toBe(0);
  });

  it('should detect and clear full columns', () => {
    // Fill a complete column
    for (let r = 0; r < 10; r++) {
      const shape = new Shape([[1]]);
      board.placeShape(shape, r, 0);
    }
    
    const result = board.checkAndClearLines();
    
    expect(result.cols.length).toBe(1);
    expect(result.cols[0]).toBe(0);
    expect(board.getCellCount()).toBe(0);
  });

  it('should clear both rows and columns simultaneously', () => {
    // Create a cross pattern that fills row 5 and column 5
    for (let i = 0; i < 10; i++) {
      board.placeShape(new Shape([[1]]), 5, i);
      board.placeShape(new Shape([[1]]), i, 5);
    }
    
    const result = board.checkAndClearLines();
    
    expect(result.rows.length).toBe(1);
    expect(result.cols.length).toBe(1);
    expect(result.totalCleared).toBe(2);
  });

  it('should check if shape can be placed', () => {
    const shape = new Shape([[1, 1], [1, 1]]);
    
    expect(board.canPlaceShape(shape, 0, 0)).toBe(true);
    expect(board.canPlaceShape(shape, 9, 9)).toBe(false);
    
    board.placeShape(shape, 0, 0);
    expect(board.canPlaceShape(shape, 0, 0)).toBe(false);
    expect(board.canPlaceShape(shape, 2, 2)).toBe(true);
  });

  it('should check if any shape can be placed', () => {
    const shapes = [
      new Shape([[1]]),
      new Shape([[1, 1]]),
      new Shape([[1], [1]]),
    ];
    
    expect(board.canPlaceAnyShape(shapes)).toBe(true);
    
    // Fill the board
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        board.placeShape(new Shape([[1]]), r, c);
      }
    }
    
    expect(board.canPlaceAnyShape(shapes)).toBe(false);
  });

  it('should reset the board', () => {
    const shape = new Shape([[1, 1], [1, 1]]);
    board.placeShape(shape, 0, 0);
    
    expect(board.getCellCount()).toBe(4);
    
    board.reset();
    
    expect(board.getCellCount()).toBe(0);
  });

  it('should get cell values correctly', () => {
    const shape = new Shape([[1]]);
    board.placeShape(shape, 5, 5);
    
    expect(board.getCell(5, 5)).toBe(1);
    expect(board.getCell(0, 0)).toBe(0);
    expect(board.getCell(-1, 0)).toBe(-1);
    expect(board.getCell(10, 10)).toBe(-1);
  });
});
