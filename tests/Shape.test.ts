import { describe, it, expect } from 'vitest';
import { Shape } from '../src/entities/Shape';

describe('Shape', () => {
  it('should create a shape from definition', () => {
    const definition = [[1, 1], [1, 1]];
    const shape = new Shape(definition);
    
    expect(shape.definition).toEqual(definition);
    expect(shape.blocks).toBe(4);
  });

  it('should count blocks correctly', () => {
    const shape1 = new Shape([[1]]);
    expect(shape1.blocks).toBe(1);
    
    const shape2 = new Shape([[1, 1, 1]]);
    expect(shape2.blocks).toBe(3);
    
    const shape3 = new Shape([[1, 0], [1, 1]]);
    expect(shape3.blocks).toBe(3);
  });

  it('should get correct width and height', () => {
    const shape1 = new Shape([[1, 1, 1]]);
    expect(shape1.getWidth()).toBe(3);
    expect(shape1.getHeight()).toBe(1);
    
    const shape2 = new Shape([[1], [1], [1]]);
    expect(shape2.getWidth()).toBe(1);
    expect(shape2.getHeight()).toBe(3);
    
    const shape3 = new Shape([[1, 1], [1, 0]]);
    expect(shape3.getWidth()).toBe(2);
    expect(shape3.getHeight()).toBe(2);
  });

  it('should generate random shapes', () => {
    const shapes = [];
    for (let i = 0; i < 10; i++) {
      shapes.push(Shape.getRandomShape());
    }
    
    // All shapes should be valid
    shapes.forEach(shape => {
      expect(shape).toBeInstanceOf(Shape);
      expect(shape.blocks).toBeGreaterThan(0);
      expect(shape.blocks).toBeLessThanOrEqual(5);
    });
  });

  it('should clone a shape', () => {
    const original = new Shape([[1, 1], [1, 0]], '#FF0000');
    const cloned = original.clone();
    
    expect(cloned).toBeInstanceOf(Shape);
    expect(cloned.definition).toEqual(original.definition);
    expect(cloned.color).toBe(original.color);
    expect(cloned.blocks).toBe(original.blocks);
    
    // Ensure it's a deep copy
    cloned.definition[0][0] = 0;
    expect(original.definition[0][0]).toBe(1);
  });
});
