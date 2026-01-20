import { useState, useRef, useEffect } from 'preact/hooks'
import type { PlacedItem as PlacedItemType } from '../models/floorplan'
import type { FurnitureItem } from '../models/furniture'
import { getFurnitureFootprint } from '../services/placement'

interface ViewState {
  scale: number
  offsetX: number
  offsetY: number
}

interface PlacedItemProps {
  item: PlacedItemType
  furniture: FurnitureItem
  scaleFactor: number
  onMove: (itemId: string, xPx: number, yPx: number) => void
  onRotate: (itemId: string, rotationDeg: number) => void
  isSelected?: boolean
  onSelect?: (itemId: string) => void
  viewState?: ViewState
}

export function PlacedItemComponent({
  item,
  furniture,
  scaleFactor,
  onMove,
  onRotate,
  isSelected = false,
  onSelect,
  viewState = { scale: 1, offsetX: 0, offsetY: 0 },
}: PlacedItemProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const itemRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = (e: MouseEvent) => {
    // Select this item
    if (onSelect) {
      onSelect(item.id)
    }

    // Start dragging
    setIsDragging(true)
    
    // Calculate drag offset in IMAGE coordinates (not screen coordinates)
    const parent = itemRef.current?.parentElement
    if (parent) {
      const parentRect = parent.getBoundingClientRect()
      const screenX = e.clientX - parentRect.left
      const screenY = e.clientY - parentRect.top
      const imageX = (screenX - viewState.offsetX) / viewState.scale
      const imageY = (screenY - viewState.offsetY) / viewState.scale
      
      // Offset relative to item's position in image space
      setDragOffset({
        x: imageX - item.xPx,
        y: imageY - item.yPx,
      })
    }

    // Prevent text selection during drag
    e.preventDefault()
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return

    const parent = itemRef.current?.parentElement
    if (!parent) return

    const parentRect = parent.getBoundingClientRect()
    
    // Convert screen coordinates to image coordinates
    const screenX = e.clientX - parentRect.left
    const screenY = e.clientY - parentRect.top
    const imageX = (screenX - viewState.offsetX) / viewState.scale
    const imageY = (screenY - viewState.offsetY) / viewState.scale
    
    // Subtract the drag offset (already in image space)
    const newX = imageX - dragOffset.x
    const newY = imageY - dragOffset.y

    onMove(item.id, newX, newY)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleRotateClick = (e: MouseEvent) => {
    e.stopPropagation()
    // Rotate 90 degrees clockwise
    const newRotation = (item.rotationDeg + 90) % 360
    onRotate(item.id, newRotation)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isSelected) return

    const nudgeAmount = 1 // pixels
    const rotateAmount = 15 // degrees

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault()
        onMove(item.id, item.xPx, item.yPx - nudgeAmount)
        break
      case 'ArrowDown':
        e.preventDefault()
        onMove(item.id, item.xPx, item.yPx + nudgeAmount)
        break
      case 'ArrowLeft':
        e.preventDefault()
        onMove(item.id, item.xPx - nudgeAmount, item.yPx)
        break
      case 'ArrowRight':
        e.preventDefault()
        onMove(item.id, item.xPx + nudgeAmount, item.yPx)
        break
      case 'r':
      case 'R':
        e.preventDefault()
        onRotate(item.id, (item.rotationDeg + rotateAmount) % 360)
        break
      case 'Delete':
      case 'Backspace':
        // Could implement delete functionality here
        break
    }
  }

  // Attach global mouse move/up handlers when dragging
  useEffect(() => {
    if (!isDragging) return

    const handleMove = (e: MouseEvent) => handleMouseMove(e)
    const handleUp = () => handleMouseUp()

    window.addEventListener('mousemove', handleMove as any)
    window.addEventListener('mouseup', handleUp as any)

    return () => {
      window.removeEventListener('mousemove', handleMove as any)
      window.removeEventListener('mouseup', handleUp as any)
    }
  }, [isDragging, viewState, dragOffset])

  // Check if this is an L-shaped footprint
  const lShapeFootprint = getFurnitureFootprint(furniture, scaleFactor)
  const rotation = `rotate(${item.rotationDeg}deg)`

  if (lShapeFootprint) {
    // Render L-shaped footprint using SVG polygon
    const points = lShapeFootprint.points
      .map(p => `${p.x},${p.y}`)
      .join(' ')

    return (
      <div
        ref={itemRef}
        class={`placed-item ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
        style={{
          position: 'absolute',
          left: `${item.xPx}px`,
          top: `${item.yPx}px`,
          width: `${lShapeFootprint.boundingBox.width}px`,
          height: `${lShapeFootprint.boundingBox.height}px`,
          cursor: isDragging ? 'grabbing' : 'grab',
          transform: rotation,
          transformOrigin: 'center center',
        }}
        onMouseDown={handleMouseDown}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        <svg
          width={lShapeFootprint.boundingBox.width}
          height={lShapeFootprint.boundingBox.height}
          style={{ position: 'absolute', top: 0, left: 0 }}
        >
          <polygon
            points={points}
            fill="rgba(59, 130, 246, 0.3)"
            stroke={isSelected ? '#f59e0b' : '#3b82f6'}
            stroke-width={isSelected ? '3' : '2'}
          />
        </svg>
        {isSelected && (
          <button
            class="rotate-button"
            onClick={handleRotateClick}
            style={{
              position: 'absolute',
              top: '-30px',
              right: '0',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '4px 8px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
            title="Rotate 90° (or press R)"
          >
            ↻
          </button>
        )}
      </div>
    )
  }

  // Render rectangular or round footprint
  const isRound = furniture.shape === 'round'
  
  return (
    <div
      ref={itemRef}
      class={`placed-item ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      style={{
        position: 'absolute',
        left: `${item.xPx}px`,
        top: `${item.yPx}px`,
        width: `${item.widthPx}px`,
        height: `${item.depthPx}px`,
        border: isSelected ? '3px solid #f59e0b' : '2px solid #3b82f6',
        borderRadius: isRound ? '50%' : '0',
        backgroundColor: 'rgba(59, 130, 246, 0.3)',
        cursor: isDragging ? 'grabbing' : 'grab',
        transform: rotation,
        transformOrigin: 'center center',
        boxSizing: 'border-box',
      }}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {isSelected && (
        <button
          class="rotate-button"
          onClick={handleRotateClick}
          style={{
            position: 'absolute',
            top: '-30px',
            right: '0',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '4px 8px',
            cursor: 'pointer',
            fontSize: '12px',
          }}
          title="Rotate 90° (or press R)"
        >
          ↻
        </button>
      )}
      <div
        style={{
          fontSize: '10px',
          color: '#1e40af',
          padding: '2px',
          textAlign: 'center',
          userSelect: 'none',
        }}
      >
        {furniture.name}
      </div>
    </div>
  )
}
