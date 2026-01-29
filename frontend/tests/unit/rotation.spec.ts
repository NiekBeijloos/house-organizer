import { describe, it, expect } from 'vitest'
import {
  rotatePlacedItem,
  movePlacedItem,
  getRotatedBoundingBox,
  getRotatedCorners,
  incrementRotation,
  snapRotationTo90,
  snapRotationTo45,
  snapRotationTo15,
  isRotatedItemWithinBounds,
  updateDimensionsAfterRotation,
} from '../../src/services/transform'
import type { PlacedItem } from '../../src/models/floorplan'

describe('Transform Service', () => {
  const mockPlacedItem: PlacedItem = {
    id: 'test-item-1',
    furnitureId: 'furniture-1',
    xPx: 100,
    yPx: 100,
    rotationDeg: 0,
    widthPx: 60,
    depthPx: 40,
    createdAt: new Date().toISOString(),
  }

  describe('rotatePlacedItem', () => {
    it('should rotate item by specified angle', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 90)
      expect(rotated.rotationDeg).toBe(90)
      expect(rotated.xPx).toBe(100)
      expect(rotated.yPx).toBe(100)
    })

    it('should normalize rotation to 0-359 range', () => {
      const rotated1 = rotatePlacedItem(mockPlacedItem, 360)
      expect(rotated1.rotationDeg).toBe(0)

      const rotated2 = rotatePlacedItem(mockPlacedItem, 450)
      expect(rotated2.rotationDeg).toBe(90)

      const rotated3 = rotatePlacedItem(mockPlacedItem, -90)
      expect(rotated3.rotationDeg).toBe(270)
    })

    it('should preserve other item properties', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 45)
      expect(rotated.id).toBe(mockPlacedItem.id)
      expect(rotated.furnitureId).toBe(mockPlacedItem.furnitureId)
      expect(rotated.widthPx).toBe(mockPlacedItem.widthPx)
      expect(rotated.depthPx).toBe(mockPlacedItem.depthPx)
    })
  })

  describe('movePlacedItem', () => {
    it('should move item to new coordinates', () => {
      const moved = movePlacedItem(mockPlacedItem, 200, 150)
      expect(moved.xPx).toBe(200)
      expect(moved.yPx).toBe(150)
    })

    it('should preserve other item properties', () => {
      const moved = movePlacedItem(mockPlacedItem, 200, 150)
      expect(moved.id).toBe(mockPlacedItem.id)
      expect(moved.rotationDeg).toBe(mockPlacedItem.rotationDeg)
      expect(moved.widthPx).toBe(mockPlacedItem.widthPx)
    })
  })

  describe('getRotatedBoundingBox', () => {
    it('should return original dimensions for 0° rotation', () => {
      const bbox = getRotatedBoundingBox(mockPlacedItem)
      expect(bbox.width).toBeCloseTo(60, 1)
      expect(bbox.height).toBeCloseTo(40, 1)
      expect(bbox.xMin).toBe(100)
      expect(bbox.yMin).toBe(100)
      expect(bbox.xMax).toBeCloseTo(160, 1)
      expect(bbox.yMax).toBeCloseTo(140, 1)
    })

    it('should swap dimensions for 90° rotation', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 90)
      const bbox = getRotatedBoundingBox(rotated)
      // At 90°, width and height should be swapped
      expect(bbox.width).toBeCloseTo(40, 1)
      expect(bbox.height).toBeCloseTo(60, 1)
    })

    it('should calculate correct bounding box for 45° rotation', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 45)
      const bbox = getRotatedBoundingBox(rotated)
      // At 45°, bounding box should be larger than original
      const expectedWidth = (60 + 40) / Math.sqrt(2)
      const expectedHeight = (60 + 40) / Math.sqrt(2)
      expect(bbox.width).toBeCloseTo(expectedWidth, 1)
      expect(bbox.height).toBeCloseTo(expectedHeight, 1)
    })

    it('should return original dimensions for 180° rotation', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 180)
      const bbox = getRotatedBoundingBox(rotated)
      expect(bbox.width).toBeCloseTo(60, 1)
      expect(bbox.height).toBeCloseTo(40, 1)
    })
  })

  describe('getRotatedCorners', () => {
    it('should return 4 corners', () => {
      const corners = getRotatedCorners(mockPlacedItem)
      expect(corners).toHaveLength(4)
    })

    it('should return correct corners for 0° rotation', () => {
      const corners = getRotatedCorners(mockPlacedItem)
      expect(corners[0]).toEqual({ x: 100, y: 100 }) // top-left
      expect(corners[1]).toEqual({ x: 160, y: 100 }) // top-right
      expect(corners[2]).toEqual({ x: 160, y: 140 }) // bottom-right
      expect(corners[3]).toEqual({ x: 100, y: 140 }) // bottom-left
    })

    it('should return correct corners for 90° rotation', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 90)
      const corners = getRotatedCorners(rotated)
      
      // Top-left stays at origin
      expect(corners[0].x).toBeCloseTo(100, 1)
      expect(corners[0].y).toBeCloseTo(100, 1)
      
      // After 90° rotation, top-right moves down
      expect(corners[1].x).toBeCloseTo(100, 1)
      expect(corners[1].y).toBeCloseTo(160, 1)
    })
  })

  describe('incrementRotation', () => {
    it('should add rotation increment', () => {
      const incremented = incrementRotation(mockPlacedItem, 15)
      expect(incremented.rotationDeg).toBe(15)
    })

    it('should handle negative increments', () => {
      const item = { ...mockPlacedItem, rotationDeg: 90 }
      const decremented = incrementRotation(item, -30)
      expect(decremented.rotationDeg).toBe(60)
    })

    it('should normalize result', () => {
      const item = { ...mockPlacedItem, rotationDeg: 350 }
      const incremented = incrementRotation(item, 20)
      expect(incremented.rotationDeg).toBe(10)
    })
  })

  describe('rotation snapping', () => {
    it('should snap to nearest 90°', () => {
      expect(snapRotationTo90(44)).toBe(0)
      expect(snapRotationTo90(45)).toBe(90) // 45 rounds to nearest which is 90
      expect(snapRotationTo90(89)).toBe(90)
      expect(snapRotationTo90(135)).toBe(180)
      expect(snapRotationTo90(136)).toBe(180)
    })

    it('should snap to nearest 45°', () => {
      expect(snapRotationTo45(22)).toBe(0)
      expect(snapRotationTo45(23)).toBe(45)
      expect(snapRotationTo45(67)).toBe(45)
      expect(snapRotationTo45(68)).toBe(90)
    })

    it('should snap to nearest 15°', () => {
      expect(snapRotationTo15(7)).toBe(0)
      expect(snapRotationTo15(8)).toBe(15)
      expect(snapRotationTo15(22)).toBe(15)
      expect(snapRotationTo15(23)).toBe(30)
    })
  })

  describe('isRotatedItemWithinBounds', () => {
    it('should return true when item is within bounds', () => {
      const result = isRotatedItemWithinBounds(mockPlacedItem, 500, 500)
      expect(result).toBe(true)
    })

    it('should return false when item exceeds width', () => {
      const item = { ...mockPlacedItem, xPx: 450 }
      const result = isRotatedItemWithinBounds(item, 500, 500)
      expect(result).toBe(false)
    })

    it('should return false when item exceeds height', () => {
      const item = { ...mockPlacedItem, yPx: 470 }
      const result = isRotatedItemWithinBounds(item, 500, 500)
      expect(result).toBe(false)
    })

    it('should account for rotation when checking bounds', () => {
      // Item at 0° fits, but at 45° might not
      const item = { ...mockPlacedItem, xPx: 450, yPx: 450 }
      const rotated = rotatePlacedItem(item, 45)
      const result = isRotatedItemWithinBounds(rotated, 500, 500)
      // At 45°, bounding box grows, so it should be out of bounds
      expect(result).toBe(false)
    })
  })

  describe('updateDimensionsAfterRotation', () => {
    it('should not swap dimensions for 0° to 0°', () => {
      const updated = updateDimensionsAfterRotation(mockPlacedItem, 0)
      expect(updated.widthPx).toBe(60)
      expect(updated.depthPx).toBe(40)
    })

    it('should swap dimensions for 0° to 90°', () => {
      const updated = updateDimensionsAfterRotation(mockPlacedItem, 90)
      expect(updated.widthPx).toBe(40)
      expect(updated.depthPx).toBe(60)
    })

    it('should not swap dimensions for 0° to 180°', () => {
      const updated = updateDimensionsAfterRotation(mockPlacedItem, 180)
      expect(updated.widthPx).toBe(60)
      expect(updated.depthPx).toBe(40)
    })

    it('should swap dimensions for 0° to 270°', () => {
      const updated = updateDimensionsAfterRotation(mockPlacedItem, 270)
      expect(updated.widthPx).toBe(40)
      expect(updated.depthPx).toBe(60)
    })

    it('should not swap dimensions for 90° to 180°', () => {
      const item = { ...mockPlacedItem, rotationDeg: 90, widthPx: 40, depthPx: 60 }
      const updated = updateDimensionsAfterRotation(item, 180)
      expect(updated.widthPx).toBe(60)
      expect(updated.depthPx).toBe(40)
    })
  })

  describe('transform integration', () => {
    it('should correctly transform item through multiple operations', () => {
      // Move, then rotate, then check bounds
      let item = mockPlacedItem
      item = movePlacedItem(item, 200, 200)
      expect(item.xPx).toBe(200)
      
      item = rotatePlacedItem(item, 45)
      expect(item.rotationDeg).toBe(45)
      
      const bbox = getRotatedBoundingBox(item)
      expect(bbox.xMin).toBe(200)
      expect(bbox.yMin).toBe(200)
      
      const withinBounds = isRotatedItemWithinBounds(item, 400, 400)
      expect(withinBounds).toBe(true)
    })

    it('should maintain precision through rotation cycles', () => {
      let item = mockPlacedItem
      
      // Rotate 4 times by 90° should return to 0° (or 360°)
      item = rotatePlacedItem(item, 90)
      item = rotatePlacedItem(item, 180)
      item = rotatePlacedItem(item, 270)
      item = rotatePlacedItem(item, 360)
      
      expect(item.rotationDeg).toBe(0)
    })
  })

  describe('edge cases', () => {
    it('should handle square items (width = depth)', () => {
      const square = { ...mockPlacedItem, widthPx: 50, depthPx: 50 }
      const rotated = rotatePlacedItem(square, 45)
      const bbox = getRotatedBoundingBox(rotated)
      
      // Square rotated by 45° should have same width and height
      expect(bbox.width).toBeCloseTo(bbox.height, 1)
    })

    it('should handle very small rotation angles', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 0.1)
      expect(rotated.rotationDeg).toBeCloseTo(0.1, 5)
      
      const bbox = getRotatedBoundingBox(rotated)
      // Should be very close to original dimensions
      expect(bbox.width).toBeCloseTo(60, 0)
      expect(bbox.height).toBeCloseTo(40, 0)
    })

    it('should handle rotation at origin (0,0)', () => {
      const item = { ...mockPlacedItem, xPx: 0, yPx: 0 }
      const rotated = rotatePlacedItem(item, 90)
      const corners = getRotatedCorners(rotated)
      
      expect(corners[0]).toEqual({ x: 0, y: 0 })
    })
  })

  describe('Fine-grained rotation', () => {
    it('should handle 1-degree rotation increments', () => {
      let item = mockPlacedItem
      for (let i = 1; i <= 5; i++) {
        item = rotatePlacedItem(item, i)
        expect(item.rotationDeg).toBe(i)
      }
    })

    it('should handle 5-degree rotation increments', () => {
      const rotations = [5, 10, 15, 20, 25]
      rotations.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        expect(rotated.rotationDeg).toBe(angle)
      })
    })

    it('should handle 15-degree rotation increments', () => {
      const rotations = [15, 30, 45, 60, 75, 90]
      rotations.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        expect(rotated.rotationDeg).toBe(angle)
      })
    })

    it('should handle 45-degree rotation increments', () => {
      const rotations = [45, 90, 135, 180, 225, 270, 315]
      rotations.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        expect(rotated.rotationDeg).toBe(angle)
      })
    })

    it('should handle fractional degree rotations', () => {
      const rotated1 = rotatePlacedItem(mockPlacedItem, 22.5)
      expect(rotated1.rotationDeg).toBeCloseTo(22.5, 5)

      const rotated2 = rotatePlacedItem(mockPlacedItem, 67.8)
      expect(rotated2.rotationDeg).toBeCloseTo(67.8, 5)
    })

    it('should handle negative rotation increments correctly', () => {
      const item = rotatePlacedItem(mockPlacedItem, 90)
      const rotatedBack = rotatePlacedItem(item, -15)
      expect(rotatedBack.rotationDeg).toBe(345) // 90 - 15 normalized to 345
    })

    it('should increment rotation with fine granularity', () => {
      let item = mockPlacedItem
      
      // Test incrementing by 5 degrees
      for (let i = 0; i < 72; i++) {
        item = incrementRotation(item, 5)
      }
      expect(item.rotationDeg).toBeCloseTo(0, 0) // Full circle (360 degrees)
      
      // Test incrementing by 1 degree
      item = mockPlacedItem
      item = incrementRotation(item, 1)
      expect(item.rotationDeg).toBe(1)
    })

    it('should maintain precision during multiple fine rotations', () => {
      let item = mockPlacedItem
      
      // Rotate by 0.5 degrees 720 times (should be 360 degrees = 0)
      for (let i = 0; i < 720; i++) {
        item = incrementRotation(item, 0.5)
      }
      
      // Allow small floating-point error
      expect(item.rotationDeg).toBeCloseTo(0, 0)
    })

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
  })
})