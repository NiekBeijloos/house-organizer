import { describe, it, expect } from 'vitest'
import {
  calculateScaleFactor,
  calibrateFloorPlan,
  pixelsToMeters,
  metersToPixels,
  millimetersToPixels,
} from '../../src/services/scale'
import { createFloorPlan } from '../../src/models/floorplan'
import type { ReferencePoint } from '../../src/models/floorplan'

describe('Scale Service', () => {
  describe('calculateScaleFactor', () => {
    it('should calculate correct scale factor for horizontal distance', () => {
      const point1: ReferencePoint = { xPx: 100, yPx: 100 }
      const point2: ReferencePoint = { xPx: 200, yPx: 100 }
      const realWorldDistance = 2.0 // 2 meters

      const scaleFactor = calculateScaleFactor(point1, point2, realWorldDistance)

      // 100 pixels = 2 meters, so scale factor = 100/2 = 50 px/m
      expect(scaleFactor).toBe(50)
    })

    it('should calculate correct scale factor for diagonal distance', () => {
      const point1: ReferencePoint = { xPx: 0, yPx: 0 }
      const point2: ReferencePoint = { xPx: 300, yPx: 400 }
      const realWorldDistance = 5.0 // 5 meters

      const scaleFactor = calculateScaleFactor(point1, point2, realWorldDistance)

      // Pixel distance = sqrt(300^2 + 400^2) = 500
      // Scale factor = 500/5 = 100 px/m
      expect(scaleFactor).toBe(100)
    })

    it('should throw error for identical points', () => {
      const point1: ReferencePoint = { xPx: 100, yPx: 100 }
      const point2: ReferencePoint = { xPx: 100, yPx: 100 }
      const realWorldDistance = 2.0

      expect(() => calculateScaleFactor(point1, point2, realWorldDistance)).toThrow(
        'Reference points must be different'
      )
    })

    it('should throw error for zero or negative real-world distance', () => {
      const point1: ReferencePoint = { xPx: 100, yPx: 100 }
      const point2: ReferencePoint = { xPx: 200, yPx: 100 }

      expect(() => calculateScaleFactor(point1, point2, 0)).toThrow(
        'Real-world distance must be positive'
      )
      expect(() => calculateScaleFactor(point1, point2, -1)).toThrow(
        'Real-world distance must be positive'
      )
    })
  })

  describe('calibrateFloorPlan', () => {
    it('should set scale factor and reference points on floor plan', () => {
      const floorPlan = createFloorPlan('data:image/png;base64,test', 1000, 800)
      const point1: ReferencePoint = { xPx: 100, yPx: 100 }
      const point2: ReferencePoint = { xPx: 200, yPx: 100 }
      const realWorldDistance = 2.0

      const calibrated = calibrateFloorPlan(floorPlan, {
        point1,
        point2,
        realWorldDistanceMeters: realWorldDistance,
      })

      expect(calibrated.scaleFactor).toBe(50) // 100 pixels / 2 meters = 50 px/m
      expect(calibrated.referencePoints).toHaveLength(2)
      expect(calibrated.referencePoints[0]).toEqual(point1)
      expect(calibrated.referencePoints[1]).toEqual(point2)
    })
  })

  describe('pixelsToMeters', () => {
    it('should convert pixels to meters correctly', () => {
      const scaleFactor = 50 // 50 px/m
      const pixels = 100

      const meters = pixelsToMeters(pixels, scaleFactor)
      expect(meters).toBe(2) // 100 / 50 = 2 meters
    })

    it('should throw error if scale factor is not set', () => {
      expect(() => pixelsToMeters(100, 0)).toThrow('Scale factor not set')
    })
  })

  describe('metersToPixels', () => {
    it('should convert meters to pixels correctly', () => {
      const scaleFactor = 50 // 50 px/m
      const meters = 3

      const pixels = metersToPixels(meters, scaleFactor)
      expect(pixels).toBe(150) // 3 * 50 = 150 pixels
    })

    it('should throw error if scale factor is not set', () => {
      expect(() => metersToPixels(3, 0)).toThrow('Scale factor not set')
    })
  })

  describe('millimetersToPixels', () => {
    it('should convert millimeters to pixels correctly', () => {
      const scaleFactor = 50 // 50 px/m
      const millimeters = 2000 // 2 meters

      const pixels = millimetersToPixels(millimeters, scaleFactor)
      expect(pixels).toBe(100) // 2000mm = 2m, 2m * 50 px/m = 100 pixels
    })
  })

  describe('scale accuracy', () => {
    it('should maintain accuracy within ±2% for typical floor plan scenarios', () => {
      // Simulate a typical scenario: a room that's 5 meters wide
      const point1: ReferencePoint = { xPx: 0, yPx: 0 }
      const point2: ReferencePoint = { xPx: 250, yPx: 0 }
      const actualDistance = 5.0 // 5 meters

      const scaleFactor = calculateScaleFactor(point1, point2, actualDistance)
      
      // Verify the scale factor is 50 px/m
      expect(scaleFactor).toBe(50)

      // Now verify that using this scale factor, we can accurately convert back
      const calculatedDistance = pixelsToMeters(250, scaleFactor)
      const error = Math.abs(calculatedDistance - actualDistance) / actualDistance

      expect(error).toBeLessThan(0.02) // Less than 2% error
    })
  })
})
