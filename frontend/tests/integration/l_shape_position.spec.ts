import { describe, it, expect } from 'vitest'
import { validateFurnitureItem } from '../../src/models/furniture'
import { generateLShapeFootprint, getFurnitureFootprint } from '../../src/services/placement'
import type { FurnitureItem } from '../../src/models/furniture'

describe('L-Shape Vertical Leg Position Integration', () => {
  describe('Validation with vertical_leg_position', () => {
    it('should validate L-shape furniture with left position', () => {
      const furniture: FurnitureItem = {
        id: 'l-sofa-left',
        name: 'L-Shaped Couch (Left)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
          vertical_leg_position: 'left',
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      expect(validateFurnitureItem(furniture)).toBe(true)
    })

    it('should validate L-shape furniture with right position', () => {
      const furniture: FurnitureItem = {
        id: 'l-sofa-right',
        name: 'L-Shaped Couch (Right)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
          vertical_leg_position: 'right',
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      expect(validateFurnitureItem(furniture)).toBe(true)
    })

    it('should validate L-shape furniture without position (defaults to left)', () => {
      const furniture: FurnitureItem = {
        id: 'l-sofa-default',
        name: 'L-Shaped Couch (Default)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      expect(validateFurnitureItem(furniture)).toBe(true)
    })

    it('should reject invalid vertical_leg_position value', () => {
      const furniture = {
        id: 'l-sofa-invalid',
        name: 'L-Shaped Couch (Invalid)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
          vertical_leg_position: 'center', // Invalid value
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      expect(validateFurnitureItem(furniture)).toBe(false)
    })
  })

  describe('Footprint generation with vertical_leg_position', () => {
    it('should generate different footprints for left vs right positions', () => {
      const furnitureLeft: FurnitureItem = {
        id: 'l-sofa-left',
        name: 'L-Shaped Couch (Left)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
          vertical_leg_position: 'left',
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      const furnitureRight: FurnitureItem = {
        ...furnitureLeft,
        id: 'l-sofa-right',
        shapeConfig: {
          ...furnitureLeft.shapeConfig!,
          vertical_leg_position: 'right',
        },
      }

      const scaleFactor = 50
      const footprintLeft = getFurnitureFootprint(furnitureLeft, scaleFactor)
      const footprintRight = getFurnitureFootprint(furnitureRight, scaleFactor)

      expect(footprintLeft).not.toBeNull()
      expect(footprintRight).not.toBeNull()
      
      // Bounding boxes should be the same
      expect(footprintLeft!.boundingBox).toEqual(footprintRight!.boundingBox)
      
      // But the polygon points should be different
      expect(footprintLeft!.points).not.toEqual(footprintRight!.points)
    })

    it('should render left-positioned L-shape correctly', () => {
      const furniture: FurnitureItem = {
        id: 'l-sofa-left',
        name: 'L-Shaped Couch (Left)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
          vertical_leg_position: 'left',
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      const scaleFactor = 50
      const footprint = getFurnitureFootprint(furniture, scaleFactor)

      expect(footprint).not.toBeNull()
      expect(footprint!.points).toHaveLength(6)
      
      // Top-left corner should be at origin for left position
      expect(footprint!.points[0]).toEqual({ x: 0, y: 0 })
      
      // Verify the L extends right and down from origin
      const hWidth = 150 // 3m * 50
      const vHeight = 125 // 2.5m * 50
      expect(footprint!.points[1]).toEqual({ x: hWidth, y: 0 })
      expect(footprint!.points[5]).toEqual({ x: 0, y: vHeight })
    })

    it('should render right-positioned L-shape correctly', () => {
      const furniture: FurnitureItem = {
        id: 'l-sofa-right',
        name: 'L-Shaped Couch (Right)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
          vertical_leg_position: 'right',
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      const scaleFactor = 50
      const footprint = getFurnitureFootprint(furniture, scaleFactor)

      expect(footprint).not.toBeNull()
      expect(footprint!.points).toHaveLength(6)
      
      // Top-left corner should still be at origin
      expect(footprint!.points[0]).toEqual({ x: 0, y: 0 })
      
      // Verify the vertical leg is on the right side
      const hWidth = 150 // 3m * 50
      const vHeight = 125 // 2.5m * 50
      expect(footprint!.points[1]).toEqual({ x: hWidth, y: 0 })
      expect(footprint!.points[2]).toEqual({ x: hWidth, y: vHeight })
    })

    it('should handle positioning correctly when scaling', () => {
      const furniture: FurnitureItem = {
        id: 'l-sofa-test',
        name: 'L-Shaped Couch',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 750, y_mm: 1800 },
          horizontal_leg: { x_mm: 2400, y_mm: 750 },
          vertical_leg_position: 'right',
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      // Test with different scale factors
      const scales = [25, 50, 100]
      
      scales.forEach(scale => {
        const footprint = getFurnitureFootprint(furniture, scale)
        expect(footprint).not.toBeNull()
        expect(footprint!.points).toHaveLength(6)
        
        // Verify bounding box scales proportionally
        const expectedWidth = (2400 / 1000) * scale // 2.4m
        const expectedHeight = (1800 / 1000) * scale // 1.8m
        expect(footprint!.boundingBox.width).toBeCloseTo(expectedWidth, 1)
        expect(footprint!.boundingBox.height).toBeCloseTo(expectedHeight, 1)
      })
    })
  })

  describe('Real-world L-shape scenarios', () => {
    it('should support placing matching L-shapes in opposing corners', () => {
      const leftCornerSofa: FurnitureItem = {
        id: 'l-sofa-left-corner',
        name: 'L-Shaped Couch (Left Corner)',
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
          vertical_leg_position: 'left',
        },
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      const rightCornerSofa: FurnitureItem = {
        ...leftCornerSofa,
        id: 'l-sofa-right-corner',
        name: 'L-Shaped Couch (Right Corner)',
        shapeConfig: {
          ...leftCornerSofa.shapeConfig!,
          vertical_leg_position: 'right',
        },
      }

      const scaleFactor = 50
      const footprintLeft = getFurnitureFootprint(leftCornerSofa, scaleFactor)
      const footprintRight = getFurnitureFootprint(rightCornerSofa, scaleFactor)

      // Both should be valid and have identical dimensions
      expect(footprintLeft).not.toBeNull()
      expect(footprintRight).not.toBeNull()
      expect(footprintLeft!.boundingBox.width).toBe(footprintRight!.boundingBox.width)
      expect(footprintLeft!.boundingBox.height).toBe(footprintRight!.boundingBox.height)
      
      // Perfect for symmetrical room layouts
      expect(validateFurnitureItem(leftCornerSofa)).toBe(true)
      expect(validateFurnitureItem(rightCornerSofa)).toBe(true)
    })

    it('should maintain geometric accuracy for both positions', () => {
      const config = {
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
      }

      const furnitureLeft: FurnitureItem = {
        id: 'test-left',
        name: 'Test Left',
        shape: 'L',
        shapeConfig: { ...config, vertical_leg_position: 'left' },
        imageUrl: 'test.png',
      }

      const furnitureRight: FurnitureItem = {
        id: 'test-right',
        name: 'Test Right',
        shape: 'L',
        shapeConfig: { ...config, vertical_leg_position: 'right' },
        imageUrl: 'test.png',
      }

      const scaleFactor = 50
      const footprintLeft = generateLShapeFootprint(furnitureLeft.shapeConfig!, scaleFactor)
      const footprintRight = generateLShapeFootprint(furnitureRight.shapeConfig!, scaleFactor)

      const expectedWidth = 150 // 3m * 50
      const expectedHeight = 125 // 2.5m * 50

      // Both should have accurate dimensions
      expect(footprintLeft.boundingBox.width).toBe(expectedWidth)
      expect(footprintLeft.boundingBox.height).toBe(expectedHeight)
      expect(footprintRight.boundingBox.width).toBe(expectedWidth)
      expect(footprintRight.boundingBox.height).toBe(expectedHeight)
    })
  })
})
