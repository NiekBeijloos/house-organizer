import { describe, it, expect } from 'vitest'
import {
  getFurnitureDimensionsInPixels,
  placeFurniture,
  isWithinBounds,
  getPlacedItemBoundingBox,
  checkOverlap,
  generateLShapeFootprint,
  generateRoundFootprint,
  getFurnitureFootprint,
} from '../../src/services/placement'
import type { FurnitureItem } from '../../src/models/furniture'

describe('Placement Service', () => {
  const sampleFurniture: FurnitureItem = {
    id: 'sofa-1',
    name: 'Test Sofa',
    x_mm: 2000, // 2 meters
    y_mm: 900, // 0.9 metersshape: 'rect',
    imageUrl: 'https://example.com/sofa.png',
    tags: ['living-room'],
  }

  describe('getFurnitureDimensionsInPixels', () => {
    it('should convert furniture dimensions from mm to pixels correctly', () => {
      const scaleFactor = 50 // 50 px/m

      const dimensions = getFurnitureDimensionsInPixels(sampleFurniture, scaleFactor)

      // 2000mm = 2m, 2m * 50 = 100px
      expect(dimensions.widthPx).toBe(100)
      // 900mm = 0.9m, 0.9m * 50 = 45px
      expect(dimensions.depthPx).toBe(45)
    })

    it('should handle different scale factors', () => {
      const scaleFactor = 100 // 100 px/m

      const dimensions = getFurnitureDimensionsInPixels(sampleFurniture, scaleFactor)

      expect(dimensions.widthPx).toBe(200) // 2m * 100
      expect(dimensions.depthPx).toBe(90) // 0.9m * 100
    })
  })

  describe('placeFurniture', () => {
    it('should create a placed item with correct dimensions and position', () => {
      const scaleFactor = 50
      const coordinates = { xPx: 100, yPx: 200 }

      const placedItem = placeFurniture(sampleFurniture, coordinates, scaleFactor)

      expect(placedItem.furnitureId).toBe('sofa-1')
      expect(placedItem.xPx).toBe(100)
      expect(placedItem.yPx).toBe(200)
      expect(placedItem.widthPx).toBe(100)
      expect(placedItem.depthPx).toBe(45)
      expect(placedItem.rotationDeg).toBe(0)
    })

    it('should support rotation', () => {
      const scaleFactor = 50
      const coordinates = { xPx: 100, yPx: 200 }

      const placedItem = placeFurniture(sampleFurniture, coordinates, scaleFactor, 90)

      expect(placedItem.rotationDeg).toBe(90)
    })
  })

  describe('isWithinBounds', () => {
    it('should return true when furniture is fully within bounds', () => {
      const coordinates = { xPx: 50, yPx: 50 }
      const widthPx = 100
      const depthPx = 50
      const floorplanWidth = 1000
      const floorplanHeight = 800

      const result = isWithinBounds(
        coordinates,
        widthPx,
        depthPx,
        floorplanWidth,
        floorplanHeight
      )

      expect(result).toBe(true)
    })

    it('should return false when furniture exceeds right boundary', () => {
      const coordinates = { xPx: 950, yPx: 50 }
      const widthPx = 100
      const depthPx = 50
      const floorplanWidth = 1000
      const floorplanHeight = 800

      const result = isWithinBounds(
        coordinates,
        widthPx,
        depthPx,
        floorplanWidth,
        floorplanHeight
      )

      expect(result).toBe(false)
    })

    it('should return false when furniture exceeds bottom boundary', () => {
      const coordinates = { xPx: 50, yPx: 780 }
      const widthPx = 100
      const depthPx = 50
      const floorplanWidth = 1000
      const floorplanHeight = 800

      const result = isWithinBounds(
        coordinates,
        widthPx,
        depthPx,
        floorplanWidth,
        floorplanHeight
      )

      expect(result).toBe(false)
    })

    it('should return false when furniture has negative coordinates', () => {
      const coordinates = { xPx: -10, yPx: 50 }
      const widthPx = 100
      const depthPx = 50
      const floorplanWidth = 1000
      const floorplanHeight = 800

      const result = isWithinBounds(
        coordinates,
        widthPx,
        depthPx,
        floorplanWidth,
        floorplanHeight
      )

      expect(result).toBe(false)
    })
  })

  describe('getPlacedItemBoundingBox', () => {
    it('should calculate correct bounding box for non-rotated item', () => {
      const placedItem = {
        id: 'item-1',
        furnitureId: 'sofa-1',
        xPx: 100,
        yPx: 200,
        widthPx: 100,
        depthPx: 50,
        rotationDeg: 0,
        createdAt: new Date().toISOString(),
      }

      const box = getPlacedItemBoundingBox(placedItem)

      expect(box.xMin).toBe(100)
      expect(box.yMin).toBe(200)
      expect(box.xMax).toBe(200)
      expect(box.yMax).toBe(250)
      expect(box.width).toBe(100)
      expect(box.height).toBe(50)
    })

    it('should calculate correct bounding box for 90-degree rotated item', () => {
      const placedItem = {
        id: 'item-1',
        furnitureId: 'sofa-1',
        xPx: 100,
        yPx: 200,
        widthPx: 100,
        depthPx: 50,
        rotationDeg: 90,
        createdAt: new Date().toISOString(),
      }

      const box = getPlacedItemBoundingBox(placedItem)

      expect(box.xMin).toBe(100)
      expect(box.yMin).toBe(200)
      // After 90° rotation: width and depth swap
      expect(Math.round(box.width)).toBe(50)
      expect(Math.round(box.height)).toBe(100)
    })
  })

  describe('checkOverlap', () => {
    it('should detect overlap between two items', () => {
      const item1 = {
        id: 'item-1',
        furnitureId: 'sofa-1',
        xPx: 100,
        yPx: 100,
        widthPx: 100,
        depthPx: 50,
        rotationDeg: 0,
        createdAt: new Date().toISOString(),
      }

      const item2 = {
        id: 'item-2',
        furnitureId: 'table-1',
        xPx: 150,
        yPx: 120,
        widthPx: 80,
        depthPx: 80,
        rotationDeg: 0,
        createdAt: new Date().toISOString(),
      }

      const overlaps = checkOverlap(item1, item2)
      expect(overlaps).toBe(true)
    })

    it('should return false when items do not overlap', () => {
      const item1 = {
        id: 'item-1',
        furnitureId: 'sofa-1',
        xPx: 100,
        yPx: 100,
        widthPx: 100,
        depthPx: 50,
        rotationDeg: 0,
        createdAt: new Date().toISOString(),
      }

      const item2 = {
        id: 'item-2',
        furnitureId: 'table-1',
        xPx: 300,
        yPx: 300,
        widthPx: 80,
        depthPx: 80,
        rotationDeg: 0,
        createdAt: new Date().toISOString(),
      }

      const overlaps = checkOverlap(item1, item2)
      expect(overlaps).toBe(false)
    })
  })

  describe('placement accuracy', () => {
    it('should maintain footprint accuracy within ±3%', () => {
      const scaleFactor = 50 // 50 px/m
      const furniture: FurnitureItem = {
        id: 'chair-1',
        name: 'Office Chair',
        x_mm: 600, // 0.6m
        y_mm: 600, // 0.6mimageUrl: '',
        tags: [],
      }

      const dimensions = getFurnitureDimensionsInPixels(furniture, scaleFactor)

      // Expected: 0.6m * 50 px/m = 30px
      const expectedPx = 30
      const widthError = Math.abs(dimensions.widthPx - expectedPx) / expectedPx
      const depthError = Math.abs(dimensions.depthPx - expectedPx) / expectedPx

      expect(widthError).toBeLessThan(0.03) // Less than 3% error
      expect(depthError).toBeLessThan(0.03)
    })
  })

  describe('L-shaped footprint geometry', () => {
    it('should generate L-shaped footprint with correct dimensions from shapeConfig', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
      }
      const scaleFactor = 50 // 50 px/m

      const footprint = generateLShapeFootprint(config, scaleFactor)

      // Expected dimensions in pixels (outer bounds from horizontal_leg.width x vertical_leg.height)
      const expectedWidth = 150 // 3m * 50 = 150px
      const expectedHeight = 125 // 2.5m * 50 = 125px

      expect(footprint.boundingBox.width).toBe(expectedWidth)
      expect(footprint.boundingBox.height).toBe(expectedHeight)
    })

    it('should generate 6 points for L-shape polygon', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
      }
      const footprint = generateLShapeFootprint(config, 50)
      
      expect(footprint.points).toHaveLength(6)
    })

    it('should have correct point coordinates for L-shape', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
      }
      const scaleFactor = 50 // 50 px/m

      const footprint = generateLShapeFootprint(config, scaleFactor)
      
      const hWidth = 150 // 3m * 50
      const hHeight = 45 // 0.9m * 50
      const vWidth = 45 // 0.9m * 50
      const vHeight = 125 // 2.5m * 50

      // Verify all 6 corners
      expect(footprint.points[0]).toEqual({ x: 0, y: 0 }) // Top-left
      expect(footprint.points[1]).toEqual({ x: hWidth, y: 0 }) // Top-right
      expect(footprint.points[2]).toEqual({ x: hWidth, y: hHeight }) // Inner corner (right)
      expect(footprint.points[3]).toEqual({ x: vWidth, y: hHeight }) // Inner corner (center)
      expect(footprint.points[4]).toEqual({ x: vWidth, y: vHeight }) // Bottom-right
      expect(footprint.points[5]).toEqual({ x: 0, y: vHeight }) // Bottom-left
    })

    it('should scale L-shape footprint correctly with different scale factors', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 750, y_mm: 1800 },
        horizontal_leg: { x_mm: 2400, y_mm: 750 },
      }
      
      // Test with scale factor 100 px/m
      const footprint100 = generateLShapeFootprint(config, 100)
      expect(footprint100.boundingBox.width).toBe(240) // 2.4m * 100
      expect(footprint100.boundingBox.height).toBe(180) // 1.8m * 100
      
      // Test with scale factor 50 px/m
      const footprint50 = generateLShapeFootprint(config, 50)
      expect(footprint50.boundingBox.width).toBe(120) // 2.4m * 50
      expect(footprint50.boundingBox.height).toBe(90) // 1.8m * 50
    })

    it('should maintain L-shape geometry accuracy within ±3%', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
      }
      const scaleFactor = 50

      const footprint = generateLShapeFootprint(config, scaleFactor)
      
      // Expected dimensions
      const expectedWidth = 150 // 3m * 50
      const expectedHeight = 125 // 2.5m * 50
      
      const widthError = Math.abs(footprint.boundingBox.width - expectedWidth) / expectedWidth
      const heightError = Math.abs(footprint.boundingBox.height - expectedHeight) / expectedHeight

      expect(widthError).toBeLessThan(0.03) // Less than 3% error
      expect(heightError).toBeLessThan(0.03)
    })

    it('should generate L-shape with vertical leg on left side (default)', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
        vertical_leg_position: 'left' as const,
      }
      const scaleFactor = 50

      const footprint = generateLShapeFootprint(config, scaleFactor)
      
      const hWidth = 150 // 3m * 50
      const hHeight = 45 // 0.9m * 50
      const vWidth = 45 // 0.9m * 50
      const vHeight = 125 // 2.5m * 50

      // Verify left-side L-shape points
      expect(footprint.points[0]).toEqual({ x: 0, y: 0 }) // Top-left
      expect(footprint.points[1]).toEqual({ x: hWidth, y: 0 }) // Top-right
      expect(footprint.points[2]).toEqual({ x: hWidth, y: hHeight }) // Inner corner (right)
      expect(footprint.points[3]).toEqual({ x: vWidth, y: hHeight }) // Inner corner (center)
      expect(footprint.points[4]).toEqual({ x: vWidth, y: vHeight }) // Bottom-right (vertical leg end)
      expect(footprint.points[5]).toEqual({ x: 0, y: vHeight }) // Bottom-left
    })

    it('should generate L-shape with vertical leg on right side', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
        vertical_leg_position: 'right' as const,
      }
      const scaleFactor = 50

      const footprint = generateLShapeFootprint(config, scaleFactor)
      
      const hWidth = 150 // 3m * 50
      const hHeight = 45 // 0.9m * 50
      const vWidth = 45 // 0.9m * 50
      const vHeight = 125 // 2.5m * 50

      // Verify right-side L-shape points (mirrored)
      expect(footprint.points[0]).toEqual({ x: 0, y: 0 }) // Top-left
      expect(footprint.points[1]).toEqual({ x: hWidth, y: 0 }) // Top-right
      expect(footprint.points[2]).toEqual({ x: hWidth, y: vHeight }) // Bottom-right (vertical leg end)
      expect(footprint.points[3]).toEqual({ x: hWidth - vWidth, y: vHeight }) // Bottom inner corner
      expect(footprint.points[4]).toEqual({ x: hWidth - vWidth, y: hHeight }) // Inner corner (center)
      expect(footprint.points[5]).toEqual({ x: 0, y: hHeight }) // Left inner corner
      
      // Bounding box should be the same regardless of position
      expect(footprint.boundingBox.width).toBe(hWidth)
      expect(footprint.boundingBox.height).toBe(vHeight)
    })

    it('should default to left position when vertical_leg_position is not specified', () => {
      const configWithoutPosition = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
      }
      const configWithLeft = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
        vertical_leg_position: 'left' as const,
      }
      const scaleFactor = 50

      const footprintDefault = generateLShapeFootprint(configWithoutPosition, scaleFactor)
      const footprintLeft = generateLShapeFootprint(configWithLeft, scaleFactor)
      
      // Should produce identical results
      expect(footprintDefault.points).toEqual(footprintLeft.points)
      expect(footprintDefault.boundingBox).toEqual(footprintLeft.boundingBox)
    })

    it('should maintain same bounding box dimensions for left and right positions', () => {
      const configLeft = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 750, y_mm: 1800 },
        horizontal_leg: { x_mm: 2400, y_mm: 750 },
        vertical_leg_position: 'left' as const,
      }
      const configRight = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 750, y_mm: 1800 },
        horizontal_leg: { x_mm: 2400, y_mm: 750 },
        vertical_leg_position: 'right' as const,
      }
      const scaleFactor = 50

      const footprintLeft = generateLShapeFootprint(configLeft, scaleFactor)
      const footprintRight = generateLShapeFootprint(configRight, scaleFactor)
      
      // Bounding box should be identical
      expect(footprintLeft.boundingBox.width).toBe(footprintRight.boundingBox.width)
      expect(footprintLeft.boundingBox.height).toBe(footprintRight.boundingBox.height)
      
      // But points should be different (mirrored)
      expect(footprintLeft.points).not.toEqual(footprintRight.points)
    })

    it('should generate valid polygon points for both left and right positions', () => {
      const config = {
        shape: 'L' as const,
        vertical_leg: { x_mm: 900, y_mm: 2500 },
        horizontal_leg: { x_mm: 3000, y_mm: 900 },
      }
      const scaleFactor = 50

      const footprintLeft = generateLShapeFootprint({ ...config, vertical_leg_position: 'left' }, scaleFactor)
      const footprintRight = generateLShapeFootprint({ ...config, vertical_leg_position: 'right' }, scaleFactor)
      
      // Both should have 6 points
      expect(footprintLeft.points).toHaveLength(6)
      expect(footprintRight.points).toHaveLength(6)
      
      // All points should be within bounding box
      footprintLeft.points.forEach(point => {
        expect(point.x).toBeGreaterThanOrEqual(0)
        expect(point.x).toBeLessThanOrEqual(footprintLeft.boundingBox.width)
        expect(point.y).toBeGreaterThanOrEqual(0)
        expect(point.y).toBeLessThanOrEqual(footprintLeft.boundingBox.height)
      })
      
      footprintRight.points.forEach(point => {
        expect(point.x).toBeGreaterThanOrEqual(0)
        expect(point.x).toBeLessThanOrEqual(footprintRight.boundingBox.width)
        expect(point.y).toBeGreaterThanOrEqual(0)
        expect(point.y).toBeLessThanOrEqual(footprintRight.boundingBox.height)
      })
    })
  })

  describe('Round footprint geometry', () => {
    it('should generate round footprint with correct dimensions for circle', () => {
      const widthMm = 1200 // 1.2m
      const depthMm = 1200 // 1.2m (circle)
      const scaleFactor = 50 // 50 px/m

      const footprint = generateRoundFootprint(widthMm, depthMm, scaleFactor)

      // Expected diameter in pixels
      const expectedDiameter = 60 // 1.2m * 50 = 60px

      expect(footprint.boundingBox.width).toBe(expectedDiameter)
      expect(footprint.boundingBox.height).toBe(expectedDiameter)
    })

    it('should generate round footprint with correct dimensions for ellipse', () => {
      const widthMm = 1800 // 1.8m
      const depthMm = 1000 // 1m (ellipse)
      const scaleFactor = 50 // 50 px/m

      const footprint = generateRoundFootprint(widthMm, depthMm, scaleFactor)

      // Expected diameters in pixels
      const expectedWidth = 90 // 1.8m * 50 = 90px
      const expectedHeight = 50 // 1m * 50 = 50px

      expect(footprint.boundingBox.width).toBe(expectedWidth)
      expect(footprint.boundingBox.height).toBe(expectedHeight)
    })

    it('should generate 32 points for smooth ellipse approximation', () => {
      const footprint = generateRoundFootprint(1200, 1200, 50)
      
      expect(footprint.points).toHaveLength(32)
    })

    it('should scale round footprint correctly with different scale factors', () => {
      const widthMm = 1200
      const depthMm = 1200
      
      // Test with scale factor 100 px/m
      const footprint100 = generateRoundFootprint(widthMm, depthMm, 100)
      expect(footprint100.boundingBox.width).toBe(120) // 1.2m * 100
      expect(footprint100.boundingBox.height).toBe(120) // 1.2m * 100
      
      // Test with scale factor 50 px/m
      const footprint50 = generateRoundFootprint(widthMm, depthMm, 50)
      expect(footprint50.boundingBox.width).toBe(60) // 1.2m * 50
      expect(footprint50.boundingBox.height).toBe(60) // 1.2m * 50
    })

    it('should maintain round footprint geometry accuracy within ±3%', () => {
      const widthMm = 1500
      const depthMm = 1000
      const scaleFactor = 50

      const footprint = generateRoundFootprint(widthMm, depthMm, scaleFactor)
      
      // Expected dimensions
      const expectedWidth = 75 // 1.5m * 50
      const expectedHeight = 50 // 1m * 50
      
      const widthError = Math.abs(footprint.boundingBox.width - expectedWidth) / expectedWidth
      const heightError = Math.abs(footprint.boundingBox.height - expectedHeight) / expectedHeight

      expect(widthError).toBeLessThan(0.03) // Less than 3% error
      expect(heightError).toBeLessThan(0.03)
    })
  })

  describe('getFurnitureFootprint', () => {
    it('should return L-shape footprint for L-shaped furniture', () => {
      const lShapeFurniture: FurnitureItem = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        x_mm: 3000,
        y_mm: 2500,shape: 'L',
        shapeConfig: {
          shape: 'L',
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
        },
        imageUrl: 'https://example.com/couch.png',
        tags: ['living-room'],
      }

      const scaleFactor = 50
      const footprint = getFurnitureFootprint(lShapeFurniture, scaleFactor)

      expect(footprint).not.toBeNull()
      expect(footprint?.points).toHaveLength(6)
      expect(footprint?.boundingBox.width).toBe(150)
      expect(footprint?.boundingBox.height).toBe(125)
    })

    it('should return round footprint for round furniture', () => {
      const roundFurniture: FurnitureItem = {
        id: 'table-1',
        name: 'Round Table',
        x_mm: 1200,
        y_mm: 1200,shape: 'round',
        imageUrl: 'https://example.com/table.png',
        tags: ['dining'],
      }

      const scaleFactor = 50
      const footprint = getFurnitureFootprint(roundFurniture, scaleFactor)

      expect(footprint).not.toBeNull()
      expect(footprint?.points).toHaveLength(32)
      expect(footprint?.boundingBox.width).toBe(60)
      expect(footprint?.boundingBox.height).toBe(60)
    })

    it('should return null for rectangular furniture', () => {
      const rectFurniture: FurnitureItem = {
        id: 'sofa-1',
        name: 'Regular Sofa',
        x_mm: 2000,
        y_mm: 900,shape: 'rect',
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      const scaleFactor = 50
      const footprint = getFurnitureFootprint(rectFurniture, scaleFactor)

      expect(footprint).toBeNull()
    })
  })
})
