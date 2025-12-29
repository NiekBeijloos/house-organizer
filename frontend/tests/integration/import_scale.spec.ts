import { describe, it, expect, beforeEach } from 'vitest'
import { createFloorPlan } from '../../src/models/floorplan'
import { calibrateFloorPlan } from '../../src/services/scale'
import { storageService } from '../../src/services/storage'
import type { ReferencePoint } from '../../src/models/floorplan'

describe('Import and Scale Integration', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    storageService.clearAll()
  })

  it('should complete the full import + scale workflow', () => {
    // Step 1: Import a floor plan
    const floorPlan = createFloorPlan(
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      1000,
      800,
      'test-floorplan.png'
    )

    expect(floorPlan.id).toBeTruthy()
    expect(floorPlan.widthPx).toBe(1000)
    expect(floorPlan.heightPx).toBe(800)
    expect(floorPlan.scaleFactor).toBeNull()

    // Step 2: Set scale using two reference points
    const point1: ReferencePoint = { xPx: 100, yPx: 100, label: 'Corner A' }
    const point2: ReferencePoint = { xPx: 600, yPx: 100, label: 'Corner B' }
    const realWorldDistance = 5.0 // 5 meters

    const calibrated = calibrateFloorPlan(floorPlan, {
      point1,
      point2,
      realWorldDistanceMeters: realWorldDistance,
    })

    expect(calibrated.scaleFactor).toBe(100) // 500 pixels / 5 meters = 100 px/m
    expect(calibrated.referencePoints).toHaveLength(2)

    // Verify scale accuracy within ±2%
    const pixelDistance = 500 // distance between points
    const calculatedMeters = pixelDistance / calibrated.scaleFactor!
    const error = Math.abs(calculatedMeters - realWorldDistance) / realWorldDistance
    expect(error).toBeLessThan(0.02)

    // Step 3: Persist calibrated floor plan
    storageService.saveFloorPlan(calibrated)

    const savedFloorPlan = storageService.getFloorPlan(calibrated.id)
    expect(savedFloorPlan).not.toBeNull()
    expect(savedFloorPlan?.scaleFactor).toBe(100)
    expect(savedFloorPlan?.referencePoints).toHaveLength(2)
  })

  it('should handle multiple floor plans independently', () => {
    // Create and calibrate first floor plan
    const floorPlan1 = createFloorPlan('data:image/png;base64,test1', 1000, 800)
    const calibrated1 = calibrateFloorPlan(floorPlan1, {
      point1: { xPx: 0, yPx: 0 },
      point2: { xPx: 100, yPx: 0 },
      realWorldDistanceMeters: 2.0,
    })
    storageService.saveFloorPlan(calibrated1)

    // Create and calibrate second floor plan
    const floorPlan2 = createFloorPlan('data:image/png;base64,test2', 1200, 900)
    const calibrated2 = calibrateFloorPlan(floorPlan2, {
      point1: { xPx: 0, yPx: 0 },
      point2: { xPx: 200, yPx: 0 },
      realWorldDistanceMeters: 4.0,
    })
    storageService.saveFloorPlan(calibrated2)

    // Verify both are saved with correct scale factors
    const saved1 = storageService.getFloorPlan(calibrated1.id)
    const saved2 = storageService.getFloorPlan(calibrated2.id)

    expect(saved1?.scaleFactor).toBe(50) // 100 / 2 = 50 px/m
    expect(saved2?.scaleFactor).toBe(50) // 200 / 4 = 50 px/m

    // Verify they're independent
    expect(saved1?.id).not.toBe(saved2?.id)
    expect(storageService.getFloorPlans()).toHaveLength(2)
  })

  it('should reject invalid scale calibration', () => {
    const floorPlan = createFloorPlan('data:image/png;base64,test', 1000, 800)

    // Same point twice (zero distance)
    expect(() =>
      calibrateFloorPlan(floorPlan, {
        point1: { xPx: 100, yPx: 100 },
        point2: { xPx: 100, yPx: 100 },
        realWorldDistanceMeters: 2.0,
      })
    ).toThrow('Reference points must be different')

    // Zero real-world distance
    expect(() =>
      calibrateFloorPlan(floorPlan, {
        point1: { xPx: 100, yPx: 100 },
        point2: { xPx: 200, yPx: 100 },
        realWorldDistanceMeters: 0,
      })
    ).toThrow('Real-world distance must be positive')

    // Negative real-world distance
    expect(() =>
      calibrateFloorPlan(floorPlan, {
        point1: { xPx: 100, yPx: 100 },
        point2: { xPx: 200, yPx: 100 },
        realWorldDistanceMeters: -1,
      })
    ).toThrow('Real-world distance must be positive')
  })
})
