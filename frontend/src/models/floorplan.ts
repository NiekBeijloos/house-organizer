// FloorPlan entity
export interface FloorPlan {
  id: string // uuid
  sourceImage: string // path or data URL
  widthPx: number
  heightPx: number
  scaleFactor: number | null // px → meters, nullable until user sets scale
  referencePoints: ReferencePoint[]
  metadata: {
    uploadedAt: string // ISO8601
    name?: string
  }
}

export interface ReferencePoint {
  xPx: number
  yPx: number
  label?: string
}

// Helper function to create a new FloorPlan
export function createFloorPlan(
  sourceImage: string,
  widthPx: number,
  heightPx: number,
  name?: string
): FloorPlan {
  return {
    id: crypto.randomUUID(),
    sourceImage,
    widthPx,
    heightPx,
    scaleFactor: null,
    referencePoints: [],
    metadata: {
      uploadedAt: new Date().toISOString(),
      name,
    },
  }
}

// Layout entity
export interface Layout {
  id: string
  floorPlanId: string // FK → FloorPlan
  placedItems: PlacedItem[]
  name?: string
  createdAt: string // ISO8601
}

// PlacedItem entity (furniture placed on floorplan)
export interface PlacedItem {
  id: string // uuid
  furnitureId: string // FK → FurnitureItem
  xPx: number
  yPx: number
  rotationDeg: number // 0–359
  widthPx: number
  depthPx: number
  createdAt: string // ISO8601
}

export function createLayout(floorPlanId: string, name?: string): Layout {
  return {
    id: crypto.randomUUID(),
    floorPlanId,
    placedItems: [],
    name,
    createdAt: new Date().toISOString(),
  }
}

export function createPlacedItem(
  furnitureId: string,
  xPx: number,
  yPx: number,
  widthPx: number,
  depthPx: number,
  rotationDeg = 0
): PlacedItem {
  return {
    id: crypto.randomUUID(),
    furnitureId,
    xPx,
    yPx,
    rotationDeg,
    widthPx,
    depthPx,
    createdAt: new Date().toISOString(),
  }
}
