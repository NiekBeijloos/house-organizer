import { describe, it, expect } from 'vitest'
import { rotatePlacedItem, getRotatedBoundingBox } from '../../src/services/transform'
import type { PlacedItem } from '../../src/models/floorplan'

describe('Fine-grained Rotation Integration Tests', () => {
  const mockPlacedItem: PlacedItem = {
    id: 'placed-1',
    furnitureId: 'furniture-1',
    xPx: 100,
    yPx: 100,
    rotationDeg: 0,
    widthPx: 80,
    depthPx: 36,
    createdAt: new Date().toISOString(),
  }

  describe('Small angle rotation increments', () => {
    it('should support 1-degree rotation increments', () => {
      let item = mockPlacedItem
      
      // Rotate by 1 degree increments
      for (let i = 1; i <= 10; i++) {
        item = rotatePlacedItem(item, i)
        expect(item.rotationDeg).toBe(i)
      }
    })

    it('should support 5-degree rotation increments', () => {
      const increments = [5, 10, 15, 20, 25, 30]
      
      increments.forEach(angle => {
        const item = rotatePlacedItem(mockPlacedItem, angle)
        expect(item.rotationDeg).toBe(angle)
      })
    })

    it('should support 15-degree rotation increments', () => {
      for (let i = 0; i < 24; i++) {
        const angle = (i * 15) % 360
        const item = rotatePlacedItem(mockPlacedItem, angle)
        expect(item.rotationDeg).toBe(angle)
      }
    })

    it('should support 45-degree rotation increments', () => {
      const angles = [45, 90, 135, 180, 225, 270, 315]
      
      angles.forEach(angle => {
        const item = rotatePlacedItem(mockPlacedItem, angle)
        expect(item.rotationDeg).toBe(angle)
      })
    })
  })

  describe('Arbitrary angle rotations', () => {
    it('should support precise decimal angle rotations', () => {
      const angles = [22.5, 37.8, 67.3, 123.7, 234.9]
      
      angles.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        expect(rotated.rotationDeg).toBeCloseTo(angle, 5)
      })
    })

    it('should handle fractional degree rotations', () => {
      const rotated1 = rotatePlacedItem(mockPlacedItem, 22.5)
      expect(rotated1.rotationDeg).toBeCloseTo(22.5, 5)

      const rotated2 = rotatePlacedItem(mockPlacedItem, 67.8)
      expect(rotated2.rotationDeg).toBeCloseTo(67.8, 5)

      const rotated3 = rotatePlacedItem(mockPlacedItem, 0.5)
      expect(rotated3.rotationDeg).toBeCloseTo(0.5, 5)
    })

    it('should handle very small rotation angles', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 0.1)
      expect(rotated.rotationDeg).toBeCloseTo(0.1, 5)
      
      const bbox = getRotatedBoundingBox(rotated)
      // Should be very close to original dimensions
      expect(bbox.width).toBeCloseTo(80, 0)
      expect(bbox.height).toBeCloseTo(36, 0)
    })
  })

  describe('Bidirectional rotation', () => {
    it('should handle negative rotation increments for counter-clockwise rotation', () => {
      let item = rotatePlacedItem(mockPlacedItem, 90)
      
      // Rotate counter-clockwise by 5 degrees
      item = rotatePlacedItem(item, item.rotationDeg - 5)
      expect(item.rotationDeg).toBe(85)
      
      // Continue rotating counter-clockwise
      item = rotatePlacedItem(item, item.rotationDeg - 15)
      expect(item.rotationDeg).toBe(70)
    })

    it('should handle crossing 0/360 boundary counter-clockwise', () => {
      let item = rotatePlacedItem(mockPlacedItem, 10)
      
      // Rotate counter-clockwise past 0
      item = rotatePlacedItem(item, item.rotationDeg - 15)
      expect(item.rotationDeg).toBe(355)
    })

    it('should handle alternating rotation directions', () => {
      let item = mockPlacedItem
      
      // Clockwise
      item = rotatePlacedItem(item, item.rotationDeg + 30)
      expect(item.rotationDeg).toBe(30)
      
      // Counter-clockwise
      item = rotatePlacedItem(item, item.rotationDeg - 10)
      expect(item.rotationDeg).toBe(20)
      
      // Clockwise again
      item = rotatePlacedItem(item, item.rotationDeg + 5)
      expect(item.rotationDeg).toBe(25)
    })
  })

  describe('Cumulative rotation precision', () => {
    it('should maintain precision through many small rotations', () => {
      let item = mockPlacedItem
      
      // Rotate by 0.5 degrees 20 times (should be 10 degrees total)
      for (let i = 0; i < 20; i++) {
        item = rotatePlacedItem(item, item.rotationDeg + 0.5)
      }
      
      expect(item.rotationDeg).toBeCloseTo(10, 1)
    })

    it('should complete full rotation with fine increments', () => {
      let item = mockPlacedItem
      
      // Rotate by 5 degrees 72 times (360 degrees)
      for (let i = 0; i < 72; i++) {
        item = rotatePlacedItem(item, item.rotationDeg + 5)
      }
      
      expect(item.rotationDeg).toBeCloseTo(0, 0)
    })

    it('should maintain precision through many operations', () => {
      let item = mockPlacedItem
      
      // Perform 100 small rotations
      for (let i = 0; i < 100; i++) {
        item = rotatePlacedItem(item, item.rotationDeg + 1.5)
      }
      
      const expectedRotation = (150) % 360
      expect(item.rotationDeg).toBeCloseTo(expectedRotation, 0)
    })
  })

  describe('Real-world alignment scenarios', () => {
    it('should support rotating furniture to precise alignment angles', () => {
      // Common real-world alignment angles
      const alignmentAngles = [22.5, 45, 67.5, 112.5, 135, 157.5]
      
      alignmentAngles.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        expect(rotated.rotationDeg).toBeCloseTo(angle, 5)
        
        // Verify bounding box is correctly calculated
        const bbox = getRotatedBoundingBox(rotated)
        expect(bbox.width).toBeGreaterThan(0)
        expect(bbox.height).toBeGreaterThan(0)
      })
    })

    it('should handle fine-tuning furniture orientation', () => {
      let item = mockPlacedItem
      
      // User places at 90 degrees
      item = rotatePlacedItem(item, 90)
      
      // Fine-tune by small increments
      item = rotatePlacedItem(item, item.rotationDeg + 2)
      expect(item.rotationDeg).toBe(92)
      
      item = rotatePlacedItem(item, item.rotationDeg - 1)
      expect(item.rotationDeg).toBe(91)
      
      item = rotatePlacedItem(item, item.rotationDeg + 0.5)
      expect(item.rotationDeg).toBeCloseTo(91.5, 5)
    })

    it('should support angled placement for irregular room layouts', () => {
      // User places furniture at odd angles to match wall angles
      const roomAngles = [23, 37, 53, 127]
      
      roomAngles.forEach(angle => {
        const item = rotatePlacedItem(mockPlacedItem, angle)
        expect(item.rotationDeg).toBe(angle)
        
        const bbox = getRotatedBoundingBox(item)
        // Ensure footprint is calculated correctly
        expect(bbox.xMin).toBe(item.xPx)
        expect(bbox.yMin).toBe(item.yPx)
      })
    })
  })

  describe('Bounding box accuracy with fine rotations', () => {
    it('should correctly calculate bounding box for arbitrary angles', () => {
      const angles = [1, 7, 13, 23, 37, 67, 83, 97]
      
      angles.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        const bbox = getRotatedBoundingBox(rotated)
        
        // Bounding box dimensions should always be positive
        expect(bbox.width).toBeGreaterThan(0)
        expect(bbox.height).toBeGreaterThan(0)
        
        // Bounding box should contain the original dimensions in some form
        expect(bbox.width).toBeGreaterThanOrEqual(Math.min(mockPlacedItem.widthPx, mockPlacedItem.depthPx))
        expect(bbox.height).toBeGreaterThanOrEqual(Math.min(mockPlacedItem.widthPx, mockPlacedItem.depthPx))
      })
    })

    it('should handle edge case angles near 90-degree boundaries', () => {
      const edgeAngles = [89, 90, 91, 179, 180, 181, 269, 270, 271, 359]
      
      edgeAngles.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        const bbox = getRotatedBoundingBox(rotated)
        
        expect(bbox.width).toBeGreaterThan(0)
        expect(bbox.height).toBeGreaterThan(0)
        expect(bbox.xMax).toBeGreaterThan(bbox.xMin)
        expect(bbox.yMax).toBeGreaterThan(bbox.yMin)
      })
    })
  })
})
