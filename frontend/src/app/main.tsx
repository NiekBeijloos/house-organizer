import { h, render } from 'preact'
import { useState } from 'preact/hooks'
import FloorplanUploader from '../components/FloorplanUploader'
import FloorplanCanvas from '../components/FloorplanCanvas'
import ScaleCalibration from '../components/ScaleCalibration'

type Floor = { sourceImage: string; widthPx: number; heightPx: number; metersPerPx?: number }

function App() {
  const [floor, setFloor] = useState<Floor | null>(null)

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
      <h1>House Organizer (dev)</h1>

      <section style={{ marginBottom: 20 }}>
        <FloorplanUploader onUpload={(p) => setFloor({ sourceImage: p.sourceImage, widthPx: p.widthPx, heightPx: p.heightPx })} />
      </section>

      {floor && (
        <section>
          <h2>Preview</h2>
          <FloorplanCanvas src={floor.sourceImage} widthPx={floor.widthPx} heightPx={floor.heightPx} />

          <h3 style={{ marginTop: 12 }}>Scale Calibration</h3>
          <ScaleCalibration
            imageSrc={floor.sourceImage}
            widthPx={floor.widthPx}
            heightPx={floor.heightPx}
            onCalibrate={(metersPerPx) => setFloor({ ...floor, metersPerPx })}
          />

          {floor.metersPerPx && (
            <div style={{ marginTop: 8 }}>Current scale: {floor.metersPerPx.toFixed(6)} meters / px</div>
          )}
        </section>
      )}
    </div>
  )
}

render(<App />, document.getElementById('app')!)
