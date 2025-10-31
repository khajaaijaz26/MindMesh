import { CONFIG } from '../utils/Config';
import { Shape } from './Shape';

export class Board {
  private grid: number[][];
  public readonly size: number;

  constructor(size = CONFIG.GRID_SIZE) {
    this.size = size;
    this.grid = this.createEmptyGrid();
  }

  private createEmptyGrid(): number[][] {
    const grid: number[][] = [];
    for (let i = 0; i < this.size; i++) {
      grid.push(new Array(this.size).fill(0));
    }
    return grid;
  }

  canPlaceShape(shape: Shape, row: number, col: number): boolean {
    const shapeHeight = shape.getHeight();
    const shapeWidth = shape.getWidth();

    // Check if shape fits within bounds
    if (row + shapeHeight > this.size || col + shapeWidth > this.size) {
      return false;
    }

    // Check if all shape blocks can be placed
    for (let r = 0; r < shapeHeight; r++) {
      for (let c = 0; c < shapeWidth; c++) {
        if (shape.definition[r][c] === 1) {
          if (this.grid[row + r][col + c] !== 0) {
            return false;
          }
        }
      }
    }

    return true;
  }

  placeShape(shape: Shape, row: number, col: number): boolean {
    if (!this.canPlaceShape(shape, row, col)) {
      return false;
    }

    const shapeHeight = shape.getHeight();
    const shapeWidth = shape.getWidth();

    for (let r = 0; r < shapeHeight; r++) {
      for (let c = 0; c < shapeWidth; c++) {
        if (shape.definition[r][c] === 1) {
          this.grid[row + r][col + c] = 1;
        }
      }
    }

    return true;
  }

  checkAndClearLines(): { rows: number[]; cols: number[]; totalCleared: number } {
    const clearedRows: number[] = [];
    const clearedCols: number[] = [];

    // Check rows
    for (let r = 0; r < this.size; r++) {
      if (this.isRowFull(r)) {
        clearedRows.push(r);
      }
    }

    // Check columns
    for (let c = 0; c < this.size; c++) {
      if (this.isColumnFull(c)) {
        clearedCols.push(c);
      }
    }

    // Clear the lines
    for (const row of clearedRows) {
      this.clearRow(row);
    }
    for (const col of clearedCols) {
      this.clearColumn(col);
    }

    const totalCleared = clearedRows.length + clearedCols.length;

    return { rows: clearedRows, cols: clearedCols, totalCleared };
  }

  private isRowFull(row: number): boolean {
    for (let c = 0; c < this.size; c++) {
      if (this.grid[row][c] === 0) {
        return false;
      }
    }
    return true;
  }

  private isColumnFull(col: number): boolean {
    for (let r = 0; r < this.size; r++) {
      if (this.grid[r][col] === 0) {
        return false;
      }
    }
    return true;
  }

  private clearRow(row: number): void {
    for (let c = 0; c < this.size; c++) {
      this.grid[row][c] = 0;
    }
  }

  private clearColumn(col: number): void {
    for (let r = 0; r < this.size; r++) {
      this.grid[r][col] = 0;
    }
  }

  canPlaceAnyShape(shapes: Shape[]): boolean {
    for (const shape of shapes) {
      for (let r = 0; r < this.size; r++) {
        for (let c = 0; c < this.size; c++) {
          if (this.canPlaceShape(shape, r, c)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  getCell(row: number, col: number): number {
    if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
      return -1;
    }
    return this.grid[row][col];
  }

  getCellCount(): number {
    let count = 0;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] !== 0) {
          count++;
        }
      }
    }
    return count;
  }

  reset(): void {
    this.grid = this.createEmptyGrid();
  }

  getGrid(): number[][] {
    return this.grid.map(row => [...row]);
  }
}
