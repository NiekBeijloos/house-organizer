import { render } from 'preact'
import { useState } from 'preact/hooks'
import './style.css'
import { ScreenAFloorplanUploader } from '../components/screens/ScreenA_FloorplanUploader'
import { ScreenAFloorplanCanvas } from '../components/screens/ScreenA_FloorplanCanvas'
import { ScreenAScaleCalibration } from '../components/screens/ScreenA_ScaleCalibration'
import { storageService } from '../services/storage'
import type { FloorPlan } from '../models/floorplan'

function App() {
  const [floorPlan, setFloorPlan] = useState<FloorPlan | null>(null)
  const [isCalibrated, setIsCalibrated] = useState(false)
  const [calibrationPoint1, setCalibrationPoint1] = useState<{ xPx: number; yPx: number } | null>(null)
  const [calibrationPoint2, setCalibrationPoint2] = useState<{ xPx: number; yPx: number } | null>(null)
  const [isSelectingPoint, setIsSelectingPoint] = useState<1 | 2 | null>(null)

  const handleFloorPlanUploaded = (newFloorPlan: FloorPlan) => {
    setFloorPlan(newFloorPlan)
    setIsCalibrated(false)
    setCalibrationPoint1(null)
    setCalibrationPoint2(null)
    setIsSelectingPoint(null)
    storageService.saveFloorPlan(newFloorPlan)
  }

  const handleCanvasClick = (x: number, y: number) => {
    if (isSelectingPoint === 1) {
      setCalibrationPoint1({ xPx: x, yPx: y })
      setIsSelectingPoint(null)
    } else if (isSelectingPoint === 2) {
      setCalibrationPoint2({ xPx: x, yPx: y })
      setIsSelectingPoint(null)
    }
  }

  const handlePointSelected = (pointNumber: 1 | 2, x: number, y: number) => {
    // Special case: x=-1, y=-1 means reset all
    if (x === -1 && y === -1) {
      setCalibrationPoint1(null)
      setCalibrationPoint2(null)
      setIsSelectingPoint(null)
      return
    }
    // x=0, y=0 means button clicked - enter selection mode
    if (x === 0 && y === 0) {
      setIsSelectingPoint(pointNumber)
      return
    }
  }

  const handleCalibrationComplete = (calibratedFloorPlan: FloorPlan) => {
    setFloorPlan(calibratedFloorPlan)
    setIsCalibrated(true)
    setCalibrationPoint1(null)
    setCalibrationPoint2(null)
    setIsSelectingPoint(null)
    storageService.saveFloorPlan(calibratedFloorPlan)
    alert('Scale calibration complete! Scale factor: ' + calibratedFloorPlan.scaleFactor?.toFixed(2) + ' px/m')
  }

  return (
    <div class="app-container">
      <header>
        <h1>House Organizer</h1>
        <p>Import floor plans, set scale, and arrange furniture</p>
      </header>

      <main>
        {!floorPlan ? (
          <ScreenAFloorplanUploader onFloorPlanUploaded={handleFloorPlanUploaded} />
        ) : (
          <div class="floorplan-workspace">
            <h2>Floor Plan: {floorPlan.metadata.name || 'Untitled'}</h2>
            
            <ScreenAFloorplanCanvas 
              floorPlan={floorPlan} 
              onCanvasClick={!isCalibrated ? handleCanvasClick : undefined}
              referencePoints={[calibrationPoint1, calibrationPoint2]}
            />

            {!isCalibrated && (
              <>
                <ScreenAScaleCalibration
                  floorPlan={floorPlan}
                  onCalibrationComplete={handleCalibrationComplete}
                  onPointSelected={handlePointSelected}
                  point1={calibrationPoint1}
                  point2={calibrationPoint2}
                />
                {isSelectingPoint && (
                  <div class="selection-instruction">
                    Click on the floor plan to select Point {isSelectingPoint}
                  </div>
                )}
              </>
            )}

            {isCalibrated && (
              <div class="calibration-status">
                <p>✓ Scale calibrated: {floorPlan.scaleFactor?.toFixed(2)} pixels/meter</p>
                <button onClick={() => setFloorPlan(null)}>Upload New Floor Plan</button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

render(<App />, document.getElementById('app')!)
