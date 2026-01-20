import type { FurnitureItem, LShapeConfig } from '../models/furniture'
import type { PlacedItem } from '../models/floorplan'
import { createPlacedItem } from '../models/floorplan'
import { millimetersToPixels } from './scale'

export interface PlacementCoordinates {
  xPx: number
  yPx: number
}

// Represents a point in 2D space
export interface Point {
  x: number
  y: number
}

// L-shaped footprint geometry
export interface LShapeFootprint {
  points: Point[] // Array of points forming the L-shape polygon (in clockwise order)
  boundingBox: {
    width: number
    height: number
  }
}

// Convert furniture dimensions from millimeters to pixels using scale factor
export function getFurnitureDimensionsInPixels(
  furniture: FurnitureItem,
  scaleFactor: number
): { widthPx: number; depthPx: number } {
  return {
    widthPx: millimetersToPixels(furniture.width_mm, scaleFactor),
    depthPx: millimetersToPixels(furniture.depth_mm, scaleFactor),
  }
}

// Create a placed item from furniture at specified coordinates
export function placeFurniture(
  furniture: FurnitureItem,
  coordinates: PlacementCoordinates,
  scaleFactor: number,
  rotationDeg = 0
): PlacedItem {
  const dimensions = getFurnitureDimensionsInPixels(furniture, scaleFactor)
  
  return createPlacedItem(
    furniture.id,
    coordinates.xPx,
    coordinates.yPx,
    dimensions.widthPx,
    dimensions.depthPx,
    rotationDeg
  )
}

// Check if coordinates are within floorplan bounds
export function isWithinBounds(
  coordinates: PlacementCoordinates,
  widthPx: number,
  depthPx: number,
  floorplanWidth: number,
  floorplanHeight: number
): boolean {
  return (
    coordinates.xPx >= 0 &&
    coordinates.yPx >= 0 &&
    coordinates.xPx + widthPx <= floorplanWidth &&
    coordinates.yPx + depthPx <= floorplanHeight
  )
}

// Calculate bounding box for a placed item considering rotation
export function getPlacedItemBoundingBox(item: PlacedItem): {
  xMin: number
  yMin: number
  xMax: number
  yMax: number
  width: number
  height: number
} {
  const radians = (item.rotationDeg * Math.PI) / 180
  const cos = Math.abs(Math.cos(radians))
  const sin = Math.abs(Math.sin(radians))

  // Rotated bounding box dimensions
  const width = item.widthPx * cos + item.depthPx * sin
  const height = item.widthPx * sin + item.depthPx * cos

  return {
    xMin: item.xPx,
    yMin: item.yPx,
    xMax: item.xPx + width,
    yMax: item.yPx + height,
    width,
    height,
  }
}

// Check if two placed items overlap
export function checkOverlap(item1: PlacedItem, item2: PlacedItem): boolean {
  const box1 = getPlacedItemBoundingBox(item1)
  const box2 = getPlacedItemBoundingBox(item2)

  return !(
    box1.xMax <= box2.xMin ||
    box1.xMin >= box2.xMax ||
    box1.yMax <= box2.yMin ||
    box1.yMin >= box2.yMax
  )
}

/**
 * Generate L-shaped footprint geometry from shapeConfig.
 * The L-shape is formed by the union of vertical_leg and horizontal_leg rectangles.
 * Origin is at top-left corner (0, 0)
 * 
 * @param config - L-shape configuration with vertical_leg and horizontal_leg dimensions
 * @param scaleFactor - Scale factor to convert mm to pixels
 * @returns L-shaped footprint with points in clockwise order
 */
export function generateLShapeFootprint(
  config: LShapeConfig,
  scaleFactor: number
): LShapeFootprint {
  // Convert dimensions to pixels
  const vWidth = millimetersToPixels(config.vertical_leg.width, scaleFactor)
  const vHeight = millimetersToPixels(config.vertical_leg.height, scaleFactor)
  const hWidth = millimetersToPixels(config.horizontal_leg.width, scaleFactor)
  const hHeight = millimetersToPixels(config.horizontal_leg.height, scaleFactor)

  // Generate L-shape points in clockwise order starting from top-left
  // The L is formed by overlapping horizontal and vertical rectangles at the origin
  const points: Point[] = [
    { x: 0, y: 0 },                           // Top-left
    { x: hWidth, y: 0 },                      // Top-right (horizontal leg end)
    { x: hWidth, y: hHeight },                // Inner corner (right)
    { x: vWidth, y: hHeight },                // Inner corner (center)
    { x: vWidth, y: vHeight },                // Bottom-right (vertical leg end)
    { x: 0, y: vHeight },                     // Bottom-left (outer)
  ]

  return {
    points,
    boundingBox: {
      width: hWidth,
      height: vHeight,
    },
  }
}

/**
 * Generate round/ellipse footprint geometry.
 * The ellipse uses width_mm as x-diameter and depth_mm as y-diameter.
 * Returns points approximating an ellipse (32 segments for smooth rendering).
 * 
 * @param widthMm - X-diameter of the ellipse in millimeters
 * @param depthMm - Y-diameter of the ellipse in millimeters  
 * @param scaleFactor - Scale factor to convert mm to pixels
 * @returns Ellipse footprint with approximated points
 */
export function generateRoundFootprint(
  widthMm: number,
  depthMm: number,
  scaleFactor: number
): LShapeFootprint {
  const radiusX = millimetersToPixels(widthMm / 2, scaleFactor)
  const radiusY = millimetersToPixels(depthMm / 2, scaleFactor)
  const segments = 32
  const points: Point[] = []

  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * 2 * Math.PI
    points.push({
      x: radiusX + radiusX * Math.cos(angle),
      y: radiusY + radiusY * Math.sin(angle),
    })
  }

  return {
    points,
    boundingBox: {
      width: radiusX * 2,
      height: radiusY * 2,
    },
  }
}

/**
 * Get footprint geometry for a furniture item.
 * Returns shape-specific footprint based on shape type (L or round).
 * Returns null for rectangular shapes (use standard rect rendering).
 */
export function getFurnitureFootprint(
  furniture: FurnitureItem,
  scaleFactor: number
): LShapeFootprint | null {
  if (furniture.shape === 'L' && furniture.shapeConfig) {
    return generateLShapeFootprint(furniture.shapeConfig, scaleFactor)
  }
  
  if (furniture.shape === 'round') {
    return generateRoundFootprint(
      furniture.width_mm,
      furniture.depth_mm,
      scaleFactor
    )
  }
  
  // Return null for rectangular footprints - use standard rendering
  return null
}
