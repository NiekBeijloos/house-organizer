import type { FloorPlan, ReferencePoint } from '../models/floorplan'

export interface ScaleCalibrationData {
  point1: ReferencePoint
  point2: ReferencePoint
  realWorldDistanceMeters: number
}

// Calculate scale factor from two reference points and a known distance
export function calculateScaleFactor(
  point1: ReferencePoint,
  point2: ReferencePoint,
  realWorldDistanceMeters: number
): number {
  // Calculate pixel distance between two points
  const dx = point2.xPx - point1.xPx
  const dy = point2.yPx - point1.yPx
  const pixelDistance = Math.sqrt(dx * dx + dy * dy)

  if (pixelDistance === 0) {
    throw new Error('Reference points must be different')
  }

  if (realWorldDistanceMeters <= 0) {
    throw new Error('Real-world distance must be positive')
  }

  // Scale factor: pixels per meter
  return pixelDistance / realWorldDistanceMeters
}

// Apply scale calibration to a floorplan
export function calibrateFloorPlan(
  floorPlan: FloorPlan,
  calibrationData: ScaleCalibrationData
): FloorPlan {
  const scaleFactor = calculateScaleFactor(
    calibrationData.point1,
    calibrationData.point2,
    calibrationData.realWorldDistanceMeters
  )

  return {
    ...floorPlan,
    scaleFactor,
    referencePoints: [calibrationData.point1, calibrationData.point2],
  }
}

// Convert pixels to meters using scale factor
export function pixelsToMeters(pixels: number, scaleFactor: number): number {
  if (!scaleFactor) {
    throw new Error('Scale factor not set')
  }
  return pixels / scaleFactor
}

// Convert meters to pixels using scale factor
export function metersToPixels(meters: number, scaleFactor: number): number {
  if (!scaleFactor) {
    throw new Error('Scale factor not set')
  }
  return meters * scaleFactor
}

// Convert millimeters to pixels using scale factor
export function millimetersToPixels(millimeters: number, scaleFactor: number): number {
  return metersToPixels(millimeters / 1000, scaleFactor)
}
