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
  onDelete: (itemId: string) => void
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
  onDelete,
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
    
    // Support modifier keys for different rotation increments
    let rotationIncrement = 90 // Default: 90 degrees
    
    if (e.shiftKey) {
      rotationIncrement = 15 // Shift: 15 degrees
    } else if (e.ctrlKey || e.metaKey) {
      rotationIncrement = 5 // Ctrl/Cmd: 5 degrees
    } else if (e.altKey) {
      rotationIncrement = 1 // Alt: 1 degree
    }
    
    const newRotation = (item.rotationDeg + rotationIncrement) % 360
    onRotate(item.id, newRotation)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isSelected) return

    const nudgeAmount = 1 // pixels
    
    // Support modifier keys for different rotation increments
    let rotateAmount = 15 // Default: 15 degrees
    if (e.shiftKey) {
      rotateAmount = 45 // Shift: 45 degrees
    } else if (e.ctrlKey || e.metaKey) {
      rotateAmount = 5 // Ctrl/Cmd: 5 degrees
    } else if (e.altKey) {
      rotateAmount = 1 // Alt: 1 degree
    }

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
      case '[': // Rotate counter-clockwise
        e.preventDefault()
        onRotate(item.id, (item.rotationDeg - rotateAmount + 360) % 360)
        break
      case ']': // Rotate clockwise
        e.preventDefault()
        onRotate(item.id, (item.rotationDeg + rotateAmount) % 360)
        break
      case 'Delete':
      case 'Backspace':
        e.preventDefault()
        onDelete(item.id)
        break
    }
  }

  const handleWheel = (e: WheelEvent) => {
    if (!isSelected) return
    
    e.preventDefault()
    e.stopPropagation()
    
    // Determine rotation increment based on modifier keys
    let rotateAmount = 5 // Default: 5 degrees per wheel tick
    if (e.shiftKey) {
      rotateAmount = 15 // Shift: 15 degrees
    } else if (e.ctrlKey || e.metaKey) {
      rotateAmount = 1 // Ctrl/Cmd: 1 degree
    }
    
    // Wheel down = rotate clockwise, wheel up = rotate counter-clockwise
    const direction = e.deltaY > 0 ? 1 : -1
    const newRotation = (item.rotationDeg + (direction * rotateAmount) + 360) % 360
    onRotate(item.id, newRotation)
  }

  const handleRotationInputChange = (e: Event) => {
    const input = e.target as HTMLInputElement
    const value = parseFloat(input.value)
    
    if (!isNaN(value)) {
      const normalizedRotation = ((value % 360) + 360) % 360
      onRotate(item.id, normalizedRotation)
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
        onWheel={handleWheel}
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
          <div
            class="rotation-controls"
            style={{
              position: 'absolute',
              top: '-35px',
              right: '0',
              display: 'flex',
              gap: '4px',
              alignItems: 'center',
            }}
          >
            <input
              type="number"
              value={Math.round(item.rotationDeg)}
              onChange={handleRotationInputChange}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              style={{
                width: '50px',
                padding: '2px 4px',
                fontSize: '11px',
                border: '1px solid #3b82f6',
                borderRadius: '3px',
                textAlign: 'center',
              }}
              title="Rotation angle in degrees"
            />
            <span style={{ fontSize: '10px', color: '#666' }}>°</span>
            <button
              class="rotate-button"
              onClick={handleRotateClick}
              onMouseDown={(e) => e.stopPropagation()}
              style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 8px',
                cursor: 'pointer',
                fontSize: '12px',
                minWidth: '24px',
              }}
              title="Rotate (90° default, Shift=15°, Ctrl=5°, Alt=1°)"
            >
              ↻
            </button>
            <button
              class="delete-button"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(item.id)
              }}
              onMouseDown={(e) => e.stopPropagation()}
              style={{
                background: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 8px',
                cursor: 'pointer',
                fontSize: '12px',
                minWidth: '24px',
              }}
              title="Delete (Delete/Backspace key)"
            >
              ×
            </button>
          </div>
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
      onWheel={handleWheel}
      tabIndex={0}
    >
      {isSelected && (
        <div
          class="rotation-controls"
          style={{
            position: 'absolute',
            top: '-35px',
            right: '0',
            display: 'flex',
            gap: '4px',
            alignItems: 'center',
          }}
        >
          <input
            type="number"
            value={Math.round(item.rotationDeg)}
            onChange={handleRotationInputChange}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              width: '50px',
              padding: '2px 4px',
              fontSize: '11px',
              border: '1px solid #3b82f6',
              borderRadius: '3px',
              textAlign: 'center',
            }}
            title="Rotation angle in degrees"
          />
          <span style={{ fontSize: '10px', color: '#666' }}>°</span>
          <button
            class="rotate-button"
            onClick={handleRotateClick}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '4px 8px',
              cursor: 'pointer',
              fontSize: '12px',
              minWidth: '24px',
            }}
            title="Rotate (90° default, Shift=15°, Ctrl=5°, Alt=1°)"
          >
            ↻
          </button>
          <button
            class="delete-button"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(item.id)
            }}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              background: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '4px 8px',
              cursor: 'pointer',
              fontSize: '12px',
              minWidth: '24px',
            }}
            title="Delete (Delete/Backspace key)"
          >
            ×
          </button>
        </div>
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
