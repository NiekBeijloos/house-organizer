import { h } from 'preact'
import { useState } from 'preact/hooks'
import type { FloorPlan } from '../../models/floorplan'
import { createFloorPlan } from '../../models/floorplan'

interface ScreenAFloorplanUploaderProps {
  onFloorPlanUploaded: (floorPlan: FloorPlan) => void
}

export function ScreenAFloorplanUploader({ onFloorPlanUploaded }: ScreenAFloorplanUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      const img = new Image()
      img.onload = () => {
        const floorPlan = createFloorPlan(dataUrl, img.width, img.height, file.name)
        onFloorPlanUploaded(floorPlan)
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer?.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleFileInput = (e: Event) => {
    const target = e.target as HTMLInputElement
    const files = target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <div class="floorplan-uploader">
      <h2>Upload Floor Plan</h2>
      <div
        class={`upload-zone ${isDragging ? 'dragging' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <p>Drag and drop an image here, or click to select</p>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          style={{ display: 'none' }}
          id="file-input"
        />
        <label for="file-input" class="upload-button">
          Select Image
        </label>
      </div>
      <style>{`
        .floorplan-uploader {
          padding: 2rem;
        }
        .upload-zone {
          border: 2px dashed #ccc;
          border-radius: 8px;
          padding: 3rem;
          text-align: center;
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .upload-zone.dragging {
          border-color: #4CAF50;
          background-color: #f0f8f0;
        }
        .upload-button {
          display: inline-block;
          padding: 0.75rem 1.5rem;
          background-color: #4CAF50;
          color: white;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          transition: background-color 0.3s ease;
        }
        .upload-button:hover {
          background-color: #45a049;
        }
      `}</style>
    </div>
  )
}
