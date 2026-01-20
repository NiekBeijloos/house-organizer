import { useRef, useState, useEffect } from 'preact/hooks'
import type { FloorPlan } from '../../models/floorplan'

export interface ViewState {
  scale: number
  offsetX: number
  offsetY: number
}

interface ScreenAFloorplanCanvasProps {
  floorPlan: FloorPlan
  onCanvasReady?: () => void
  onCanvasClick?: (x: number, y: number) => void
  referencePoints?: Array<{ xPx: number; yPx: number; label?: string } | null>
  onViewStateChange?: (viewState: ViewState) => void
}

export function ScreenAFloorplanCanvas({ floorPlan, onCanvasReady, onCanvasClick, referencePoints, onViewStateChange }: ScreenAFloorplanCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [viewState, setViewState] = useState<ViewState>({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  })
  const [isPanning, setIsPanning] = useState(false)
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 })

  // Notify parent of view state changes
  useEffect(() => {
    if (onViewStateChange) {
      onViewStateChange(viewState)
    }
  }, [viewState, onViewStateChange])

  // Draw the floorplan image
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      // Set canvas size to match container
      const container = containerRef.current
      if (container) {
        canvas.width = container.clientWidth
        canvas.height = container.clientHeight
      }

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Calculate initial scale to fit image in viewport
      const scaleX = canvas.width / img.width
      const scaleY = canvas.height / img.height
      const initialScale = Math.min(scaleX, scaleY) * 0.9

      // Center the image
      const offsetX = (canvas.width - img.width * initialScale) / 2
      const offsetY = (canvas.height - img.height * initialScale) / 2

      setViewState({ scale: initialScale, offsetX, offsetY })

      // Draw image
      ctx.save()
      ctx.translate(offsetX, offsetY)
      ctx.scale(initialScale, initialScale)
      ctx.drawImage(img, 0, 0)
      ctx.restore()

      if (onCanvasReady) onCanvasReady()
    }
    img.src = floorPlan.sourceImage
  }, [floorPlan.sourceImage, onCanvasReady])

  // Redraw when view state changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()
      ctx.translate(viewState.offsetX, viewState.offsetY)
      ctx.scale(viewState.scale, viewState.scale)
      ctx.drawImage(img, 0, 0)
      
      // Draw reference points
      if (referencePoints) {
        referencePoints.forEach((point, index) => {
          if (point) {
            // Draw circle marker
            ctx.fillStyle = '#FF0000'
            ctx.strokeStyle = '#FFFFFF'
            ctx.lineWidth = 2 / viewState.scale
            ctx.beginPath()
            ctx.arc(point.xPx, point.yPx, 8 / viewState.scale, 0, 2 * Math.PI)
            ctx.fill()
            ctx.stroke()
            
            // Draw label
            ctx.fillStyle = '#FFFFFF'
            ctx.font = `bold ${16 / viewState.scale}px sans-serif`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(String(index + 1), point.xPx, point.yPx)
          }
        })
      }
      
      ctx.restore()
    }
    img.src = floorPlan.sourceImage
  }, [viewState, floorPlan.sourceImage, referencePoints])

  const handleWheel = (e: WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = viewState.scale * delta

    // Limit zoom range
    if (newScale < 0.1 || newScale > 10) return

    // Zoom towards mouse position
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const newOffsetX = mouseX - (mouseX - viewState.offsetX) * delta
    const newOffsetY = mouseY - (mouseY - viewState.offsetY) * delta

    setViewState({ scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY })
  }

  const handleMouseDown = (e: MouseEvent) => {
    setIsPanning(true)
    setLastMousePos({ x: e.clientX, y: e.clientY })
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isPanning) return

    const dx = e.clientX - lastMousePos.x
    const dy = e.clientY - lastMousePos.y

    setViewState({
      ...viewState,
      offsetX: viewState.offsetX + dx,
      offsetY: viewState.offsetY + dy,
    })

    setLastMousePos({ x: e.clientX, y: e.clientY })
  }

  const handleMouseUp = () => {
    setIsPanning(false)
  }

  const handleClick = (e: MouseEvent) => {
    if (!onCanvasClick || isPanning) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const canvasX = e.clientX - rect.left
    const canvasY = e.clientY - rect.top

    // Convert canvas coordinates to image coordinates
    const imageX = (canvasX - viewState.offsetX) / viewState.scale
    const imageY = (canvasY - viewState.offsetY) / viewState.scale

    onCanvasClick(imageX, imageY)
  }

  return (
    <div class="floorplan-canvas-container" ref={containerRef}>
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
        style={{ cursor: isPanning ? 'grabbing' : (onCanvasClick ? 'crosshair' : 'grab') }}
      />
      <div class="zoom-info">
        Zoom: {(viewState.scale * 100).toFixed(0)}%
      </div>
      <style>{`
        .floorplan-canvas-container {
          position: relative;
          width: 100%;
          height: 600px;
          border: 1px solid #ccc;
          overflow: hidden;
        }
        .floorplan-canvas-container canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        .zoom-info {
          position: absolute;
          bottom: 10px;
          right: 10px;
          background: rgba(0, 0, 0, 0.7);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 4px;
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  )
}
