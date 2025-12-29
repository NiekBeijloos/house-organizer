export interface PointPx {
  xPx: number
  yPx: number
  label?: string
}

export interface FloorPlan {
  id: string
  sourceImage: string
  widthPx: number
  heightPx: number
  scaleFactor?: number | null // px -> meters (nullable until set)
  referencePoints: PointPx[]
  metadata?: { uploadedAt: string; name?: string }
}
