export interface PointPx { xPx: number; yPx: number }

export function distancePx(a: PointPx, b: PointPx) {
  const dx = a.xPx - b.xPx
  const dy = a.yPx - b.yPx
  return Math.hypot(dx, dy)
}

// Computes scale as meters per pixel (realMeters / distancePx)
export function computeScaleFactorMetersPerPx(a: PointPx, b: PointPx, realWorldDistanceMm: number) {
  const dPx = distancePx(a, b)
  if (dPx <= 0) throw new Error('zero pixel distance')
  const realMeters = Number(realWorldDistanceMm) / 1000
  return realMeters / dPx
}

// Convert millimeters to pixels using metersPerPx scale
export function mmToPx(mm: number, metersPerPx: number) {
  const meters = mm / 1000
  return metersPerPx <= 0 ? 0 : meters / metersPerPx
}
