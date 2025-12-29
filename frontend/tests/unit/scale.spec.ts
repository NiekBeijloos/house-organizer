import { describe, it, expect } from 'vitest'
import { computeScaleFactorMetersPerPx, mmToPx } from '../../src/services/scale'

describe('scale math', () => {
  it('computes metersPerPx and mm->px correctly', () => {
    const a = { xPx: 0, yPx: 0 }
    const b = { xPx: 100, yPx: 0 }
    const metersPerPx = computeScaleFactorMetersPerPx(a, b, 2000) // 2000mm = 2m over 100px -> 0.02 m/px
    expect(metersPerPx).toBeCloseTo(0.02, 6)
    const px = mmToPx(500, metersPerPx) // 500mm = 0.5m -> px = 0.5 / 0.02 = 25
    expect(px).toBeCloseTo(25, 6)
  })
})
