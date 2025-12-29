export interface FurnitureItem {
  id: string
  name: string
  footprintWidthMm: number
  footprintDepthMm: number
  heightMm?: number
  icon?: string
  tags?: string[]
}

export interface PlacedItem {
  id: string
  furnitureId: string
  xPx: number
  yPx: number
  rotationDeg: number
  widthPx: number
  depthPx: number
  createdAt: string
}

export interface Layout {
  id: string
  floorPlanId: string
  placedItems: PlacedItem[]
  name?: string
  createdAt: string
}

export interface UserFurnitureSet {
  id: string
  name: string
  sourceFile?: string
  items: FurnitureItem[]
  importedAt: string
}
