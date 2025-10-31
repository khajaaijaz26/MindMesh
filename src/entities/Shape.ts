import { CONFIG } from '../utils/Config';

export type ShapeDefinition = number[][];

export class Shape {
  public definition: ShapeDefinition;
  public color: string;
  public blocks: number;

  constructor(definition: ShapeDefinition, color?: string) {
    this.definition = definition;
    this.color = color || CONFIG.COLORS.TILE;
    this.blocks = this.countBlocks();
  }

  private countBlocks(): number {
    let count = 0;
    for (const row of this.definition) {
      for (const cell of row) {
        if (cell === 1) count++;
      }
    }
    return count;
  }

  static getRandomShape(): Shape {
    const shapes: ShapeDefinition[] = [
      // Single block
      [[1]],
      
      // 2 blocks - line
      [[1, 1]],
      [[1], [1]],
      
      // 3 blocks - line
      [[1, 1, 1]],
      [[1], [1], [1]],
      
      // 3 blocks - L shapes
      [[1, 0], [1, 1]],
      [[0, 1], [1, 1]],
      [[1, 1], [1, 0]],
      [[1, 1], [0, 1]],
      
      // 4 blocks - square
      [[1, 1], [1, 1]],
      
      // 4 blocks - line
      [[1, 1, 1, 1]],
      [[1], [1], [1], [1]],
      
      // 4 blocks - T shape
      [[1, 1, 1], [0, 1, 0]],
      [[0, 1], [1, 1], [0, 1]],
      
      // 4 blocks - L shapes
      [[1, 0], [1, 0], [1, 1]],
      [[0, 1], [0, 1], [1, 1]],
      [[1, 1], [1, 0], [1, 0]],
      [[1, 1], [0, 1], [0, 1]],
      
      // 5 blocks - plus
      [[0, 1, 0], [1, 1, 1], [0, 1, 0]],
      
      // 5 blocks - T
      [[1, 1, 1], [0, 1, 0], [0, 1, 0]],
      
      // 5 blocks - L
      [[1, 0], [1, 0], [1, 0], [1, 1]],
      [[0, 1], [0, 1], [0, 1], [1, 1]],
    ];

    const randomDef = shapes[Math.floor(Math.random() * shapes.length)];
    return new Shape(randomDef);
  }

  getWidth(): number {
    return this.definition[0]?.length || 0;
  }

  getHeight(): number {
    return this.definition.length;
  }

  clone(): Shape {
    return new Shape(
      this.definition.map(row => [...row]),
      this.color
    );
  }
}
