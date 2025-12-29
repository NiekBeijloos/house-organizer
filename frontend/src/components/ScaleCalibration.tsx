import { h } from 'preact'
import { useState } from 'preact/hooks'
import type { PointPx } from '../services/scale'

type Props = {
  imageSrc: string
  widthPx: number
  heightPx: number
  onCalibrate: (metersPerPx: number) => void
}

export default function ScaleCalibration({ imageSrc, widthPx, heightPx, onCalibrate }: Props) {
  const [points, setPoints] = useState<PointPx[]>([])
  const [distanceMm, setDistanceMm] = useState('2000')

  function clickCanvas(e: MouseEvent) {
    const target = e.currentTarget as HTMLElement
    const rect = target.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setPoints(prev => prev.length >= 2 ? [{ xPx: x, yPx: y }] : [...prev, { xPx: x, yPx: y }])
  }

  function apply() {
    if (points.length < 2) return
    // compute scale locally using simple formula to avoid circular deps
    const dx = points[0].xPx - points[1].xPx
    const dy = points[0].yPx - points[1].yPx
    const dPx = Math.hypot(dx, dy)
    const meters = Number(distanceMm) / 1000
    const metersPerPx = meters / dPx
    onCalibrate(metersPerPx)
  }

  return (
    <div>
      <div style={{ position: 'relative', width: 400, height: 300, border: '1px solid #ddd', overflow: 'hidden' }} onClick={clickCanvas}>
        <img src={imageSrc} alt="floorplan" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        {points.map((p, i) => (
          <div key={i} style={{ position: 'absolute', left: p.xPx - 6, top: p.yPx - 6, width: 12, height: 12, background: 'red', borderRadius: 6 }} />
        ))}
      </div>
      <div style={{ marginTop: 8 }}>
        <label>Real distance (mm): <input value={distanceMm} onInput={(e: any) => setDistanceMm(e.target.value)} /></label>
        <button onClick={apply} style={{ marginLeft: 8 }}>Calibrate</button>
      </div>
    </div>
  )
}
