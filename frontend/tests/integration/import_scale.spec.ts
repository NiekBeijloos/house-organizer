import { describe, it, expect } from 'vitest'
import { parseJsonManifest } from '../../src/services/imports/manifest'
import { computeScaleFactorMetersPerPx, mmToPx } from '../../src/services/scale'

describe('import + scale flow (integration)', () => {
  it('parses manifest and computes px sizes using scale', () => {
    const json = JSON.stringify([
      { id: 'chair-1', name: 'Chair', footprintWidthMm: 500, footprintDepthMm: 500 }
    ])
    const { set, errors } = parseJsonManifest(json, 'test')
    expect(errors).toBeUndefined()
    expect(set).toBeDefined()
    const item = set!.items[0]
    // simulate scale: 200 px between points equals 4 meters (4000mm)
    const a = { xPx: 0, yPx: 0 }
    const b = { xPx: 200, yPx: 0 }
    const metersPerPx = computeScaleFactorMetersPerPx(a, b, 4000)
    const widthPx = mmToPx(item.footprintWidthMm, metersPerPx)
    expect(widthPx).toBeGreaterThan(0)
  })
})
