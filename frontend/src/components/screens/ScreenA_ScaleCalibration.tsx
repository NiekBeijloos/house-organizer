import { h } from 'preact'
import { useState } from 'preact/hooks'
import type { FloorPlan, ReferencePoint } from '../../models/floorplan'
import { calibrateFloorPlan } from '../../services/scale'

interface ScreenAScaleCalibrationProps {
  floorPlan: FloorPlan
  onCalibrationComplete: (calibratedFloorPlan: FloorPlan) => void
  onPointSelected: (pointNumber: 1 | 2, x: number, y: number) => void
  point1: ReferencePoint | null
  point2: ReferencePoint | null
}

export function ScreenAScaleCalibration({
  floorPlan,
  onCalibrationComplete,
  onPointSelected,
  point1,
  point2,
}: ScreenAScaleCalibrationProps) {
  const [realWorldDistance, setRealWorldDistance] = useState<string>('')

  const handleCalibrate = () => {
    if (!point1 || !point2) {
      alert('Please select both reference points')
      return
    }

    const distance = parseFloat(realWorldDistance)
    if (isNaN(distance) || distance <= 0) {
      alert('Please enter a valid distance in meters')
      return
    }

    try {
      const calibrated = calibrateFloorPlan(floorPlan, {
        point1,
        point2,
        realWorldDistanceMeters: distance,
      })
      onCalibrationComplete(calibrated)
    } catch (error) {
      alert(`Calibration error: ${(error as Error).message}`)
    }
  }

  const handleReset = () => {
    // Clear points by calling with special reset signal
    onPointSelected(1, -1, -1)
    setRealWorldDistance('')
  }

  return (
    <div class="scale-calibration">
      <h3>Set Scale</h3>
      <p>Click two reference points on the floor plan and enter the real-world distance between them.</p>

      <div class="calibration-controls">
        <div class="point-selection">
          <button
            onClick={() => onPointSelected(1, 0, 0)}
            disabled={point1 !== null}
            class={point1 ? 'selected' : ''}
          >
            {point1 ? `Point 1: (${point1.xPx.toFixed(0)}, ${point1.yPx.toFixed(0)})` : 'Select Point 1'}
          </button>
          <button
            onClick={() => onPointSelected(2, 0, 0)}
            disabled={!point1 || point2 !== null}
            class={point2 ? 'selected' : ''}
          >
            {point2 ? `Point 2: (${point2.xPx.toFixed(0)}, ${point2.yPx.toFixed(0)})` : 'Select Point 2'}
          </button>
        </div>

        <div class="distance-input">
          <label>
            Real-world distance (meters):
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={realWorldDistance}
              onInput={(e) => setRealWorldDistance((e.target as HTMLInputElement).value)}
              placeholder="e.g., 3.5"
            />
          </label>
        </div>

        <div class="action-buttons">
          <button onClick={handleCalibrate} disabled={!point1 || !point2 || !realWorldDistance}>
            Calibrate Scale
          </button>
          <button onClick={handleReset} class="reset-button">
            Reset
          </button>
        </div>
      </div>



      <style>{`
        .scale-calibration {
          padding: 1.5rem;
          background: #f9f9f9;
          border-radius: 8px;
          margin-top: 1rem;
        }
        .calibration-controls {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .point-selection {
          display: flex;
          gap: 1rem;
        }
        .point-selection button {
          flex: 1;
          padding: 0.75rem 1rem;
          background-color: #4CAF50;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
        }
        .point-selection button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }
        .point-selection button.selected {
          background-color: #45a049;
        }
        .distance-input label {
          display: block;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }
        .distance-input input {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #ccc;
          border-radius: 4px;
          font-size: 1rem;
        }
        .action-buttons {
          display: flex;
          gap: 1rem;
        }
        .action-buttons button {
          flex: 1;
          padding: 0.75rem 1rem;
          background-color: #2196F3;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
        }
        .action-buttons button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }
        .action-buttons .reset-button {
          background-color: #f44336;
        }
        .instruction {
          margin-top: 1rem;
          padding: 0.75rem;
          background: #fff3cd;
          border: 1px solid #ffc107;
          border-radius: 4px;
          font-weight: 500;
          text-align: center;
        }
      `}</style>
    </div>
  )
}
