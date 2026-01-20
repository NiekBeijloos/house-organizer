import type { PlacedItem } from '../models/floorplan'

export interface RotatedBoundingBox {
  xMin: number
  yMin: number
  xMax: number
  yMax: number
  width: number
  height: number
}

export interface TransformMatrix {
  a: number // scale x
  b: number // skew y
  c: number // skew x
  d: number // scale y
  e: number // translate x
  f: number // translate y
}

/**
 * Rotate a placed item by a specified angle (in degrees)
 * Returns a new PlacedItem with updated rotation
 */
export function rotatePlacedItem(
  item: PlacedItem,
  rotationDeg: number
): PlacedItem {
  // Normalize rotation to 0-359 range
  const normalizedRotation = ((rotationDeg % 360) + 360) % 360

  return {
    ...item,
    rotationDeg: normalizedRotation,
  }
}

/**
 * Move a placed item to new coordinates
 * Returns a new PlacedItem with updated position
 */
export function movePlacedItem(
  item: PlacedItem,
  xPx: number,
  yPx: number
): PlacedItem {
  return {
    ...item,
    xPx,
    yPx,
  }
}

/**
 * Calculate the bounding box of a placed item after rotation
 * This accounts for how rotation affects the overall footprint
 */
export function getRotatedBoundingBox(item: PlacedItem): RotatedBoundingBox {
  const radians = (item.rotationDeg * Math.PI) / 180
  const cos = Math.abs(Math.cos(radians))
  const sin = Math.abs(Math.sin(radians))

  // Calculate the rotated bounding box dimensions
  // When a rectangle is rotated, its axis-aligned bounding box grows
  const rotatedWidth = item.widthPx * cos + item.depthPx * sin
  const rotatedHeight = item.widthPx * sin + item.depthPx * cos

  return {
    xMin: item.xPx,
    yMin: item.yPx,
    xMax: item.xPx + rotatedWidth,
    yMax: item.yPx + rotatedHeight,
    width: rotatedWidth,
    height: rotatedHeight,
  }
}

/**
 * Get the four corner points of a placed item after rotation
 * Returns points in clockwise order starting from top-left
 */
export function getRotatedCorners(item: PlacedItem): Array<{ x: number; y: number }> {
  const radians = (item.rotationDeg * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)

  // Original corners (before rotation)
  const corners = [
    { x: 0, y: 0 }, // top-left
    { x: item.widthPx, y: 0 }, // top-right
    { x: item.widthPx, y: item.depthPx }, // bottom-right
    { x: 0, y: item.depthPx }, // bottom-left
  ]

  // Apply rotation transformation around the top-left corner (origin)
  return corners.map(corner => ({
    x: item.xPx + corner.x * cos - corner.y * sin,
    y: item.yPx + corner.x * sin + corner.y * cos,
  }))
}

/**
 * Create a CSS transform matrix for a placed item
 * Useful for rendering with CSS transforms
 */
export function getTransformMatrix(item: PlacedItem): TransformMatrix {
  const radians = (item.rotationDeg * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)

  return {
    a: cos,
    b: sin,
    c: -sin,
    d: cos,
    e: item.xPx,
    f: item.yPx,
  }
}

/**
 * Apply a rotation increment to a placed item
 * Useful for keyboard shortcuts (e.g., rotate +15Â°)
 */
export function incrementRotation(
  item: PlacedItem,
  incrementDeg: number
): PlacedItem {
  return rotatePlacedItem(item, item.rotationDeg + incrementDeg)
}

/**
 * Snap rotation to nearest 90-degree increment
 */
export function snapRotationTo90(rotationDeg: number): number {
  return Math.round(rotationDeg / 90) * 90
}

/**
 * Snap rotation to nearest 45-degree increment
 */
export function snapRotationTo45(rotationDeg: number): number {
  return Math.round(rotationDeg / 45) * 45
}

/**
 * Snap rotation to nearest 15-degree increment
 */
export function snapRotationTo15(rotationDeg: number): number {
  return Math.round(rotationDeg / 15) * 15
}

/**
 * Check if a rotated item is within floorplan bounds
 */
export function isRotatedItemWithinBounds(
  item: PlacedItem,
  floorplanWidth: number,
  floorplanHeight: number
): boolean {
  const bbox = getRotatedBoundingBox(item)
  
  return (
    bbox.xMin >= 0 &&
    bbox.yMin >= 0 &&
    bbox.xMax <= floorplanWidth &&
    bbox.yMax <= floorplanHeight
  )
}

/**
 * Update item dimensions after rotation (swap width/depth for 90Â° rotations)
 * This is useful when you want to update the stored dimensions
 */
export function updateDimensionsAfterRotation(
  item: PlacedItem,
  newRotationDeg: number
): PlacedItem {
  const oldRotationNormalized = ((item.rotationDeg % 360) + 360) % 360
  const newRotationNormalized = ((newRotationDeg % 360) + 360) % 360
  
  // Check if rotation changed by an odd multiple of 90 degrees
  const rotationDelta = Math.abs(newRotationNormalized - oldRotationNormalized)
  const shouldSwapDimensions = 
    Math.abs(Math.round(rotationDelta / 90) % 2) === 1

  if (shouldSwapDimensions) {
    return {
      ...item,
      widthPx: item.depthPx,
      depthPx: item.widthPx,
      rotationDeg: newRotationNormalized,
    }
  }

  return {
    ...item,
    rotationDeg: newRotationNormalized,
  }
}
