import { useState, useRef } from 'preact/hooks'
import type { FloorPlan, PlacedItem } from '../../models/floorplan'
import type { FurnitureItem, UserFurnitureSet } from '../../models/furniture'
import { ScreenAFloorplanCanvas, type ViewState } from './ScreenA_FloorplanCanvas'
import { PlacedItemComponent } from '../PlacedItem'
import { 
  placeFurniture, 
  getFurnitureDimensionsInPixels,
  getFurnitureFootprint,
} from '../../services/placement'

interface ScreenBPlacementToolProps {
  floorPlan: FloorPlan
  placedItems: PlacedItem[]
  onItemPlaced: (item: PlacedItem) => void
  onItemMoved: (itemId: string, xPx: number, yPx: number) => void
  onItemRotated: (itemId: string, rotationDeg: number) => void
  onItemDeleted: (itemId: string) => void
  selectedItemId: string | null
  onItemSelected: (itemId: string) => void
  draggedFurniture: FurnitureItem | null
  onDragEnd: () => void
  furnitureSets: UserFurnitureSet[]
}

export function ScreenBPlacementTool({
  floorPlan,
  placedItems,
  onItemPlaced,
  onItemMoved,
  onItemRotated,
  onItemDeleted,
  selectedItemId,
  onItemSelected,
  draggedFurniture,
  onDragEnd,
  furnitureSets,
}: ScreenBPlacementToolProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false)
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null)
  const [viewState, setViewState] = useState<ViewState>({ scale: 1, offsetX: 0, offsetY: 0 })
  const canvasRef = useRef<HTMLDivElement>(null)

  // Helper to find furniture by ID
  const findFurniture = (furnitureId: string): FurnitureItem | undefined => {
    for (const set of furnitureSets) {
      const furniture = set.items.find(item => item.id === furnitureId)
      if (furniture) return furniture
    }
    return undefined
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    setIsDraggingOver(true)

    // Track mouse position in image coordinates for preview
    if (canvasRef.current && draggedFurniture) {
      const rect = canvasRef.current.getBoundingClientRect()
      const screenX = e.clientX - rect.left
      const screenY = e.clientY - rect.top
      
      // Convert to image coordinates
      const imageX = (screenX - viewState.offsetX) / viewState.scale
      const imageY = (screenY - viewState.offsetY) / viewState.scale
      
      setMousePosition({
        x: imageX,
        y: imageY,
      })
    }
  }

  const handleDragLeave = () => {
    setIsDraggingOver(false)
    setMousePosition(null)
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDraggingOver(false)
    setMousePosition(null)

    if (!draggedFurniture || !floorPlan.scaleFactor) {
      alert('Cannot place furniture: scale not calibrated')
      onDragEnd()
      return
    }

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const screenX = e.clientX - rect.left
    const screenY = e.clientY - rect.top

    // Convert screen coordinates to image coordinates accounting for pan/zoom
    const imageX = (screenX - viewState.offsetX) / viewState.scale
    const imageY = (screenY - viewState.offsetY) / viewState.scale

    // Place the furniture at the image coordinates
    const placedItem = placeFurniture(
      draggedFurniture,
      { xPx: imageX, yPx: imageY },
      floorPlan.scaleFactor
    )

    onItemPlaced(placedItem)
    onItemSelected(placedItem.id) // Auto-select newly placed item
    onDragEnd()
  }

  const handleBackgroundClick = (e: MouseEvent) => {
    // Only deselect if clicking on the background (not on a placed furniture item)
    const target = e.target as HTMLElement
    const clickedOnFurniture = target.closest('.placed-item')
    
    if (!clickedOnFurniture) {
      onItemSelected('')
    }
  }

  // Render placed items as interactive components
  const renderPlacedItems = () => {
    if (!floorPlan.scaleFactor) return null

    return placedItems.map((item) => {
      const furniture = findFurniture(item.furnitureId)
      if (!furniture) return null

      return (
        <PlacedItemComponent
          key={item.id}
          item={item}
          furniture={furniture}
          scaleFactor={floorPlan.scaleFactor!}
          onMove={onItemMoved}
          onRotate={onItemRotated}
          onDelete={onItemDeleted}
          isSelected={selectedItemId === item.id}
          onSelect={onItemSelected}
          viewState={viewState}
        />
      )
    })
  }

  // Render drag preview
  const renderDragPreview = () => {
    if (!draggedFurniture || !mousePosition || !floorPlan.scaleFactor) return null

    const dimensions = getFurnitureDimensionsInPixels(draggedFurniture, floorPlan.scaleFactor)
    const lShapeFootprint = getFurnitureFootprint(draggedFurniture, floorPlan.scaleFactor)

    if (lShapeFootprint) {
      // Render L-shaped drag preview
      const points = lShapeFootprint.points
        .map(p => `${p.x},${p.y}`)
        .join(' ')
      
      return (
        <svg
          class="drag-preview-svg"
          style={{
            position: 'absolute',
            left: `${mousePosition.x}px`,
            top: `${mousePosition.y}px`,
            width: `${lShapeFootprint.boundingBox.width}px`,
            height: `${lShapeFootprint.boundingBox.height}px`,
            pointerEvents: 'none',
          }}
        >
          <polygon
            points={points}
            fill="rgba(76, 175, 80, 0.4)"
            stroke="#4CAF50"
            stroke-width="2"
            stroke-dasharray="5,5"
          />
        </svg>
      )
    }

    return (
      <div
        class="drag-preview"
        style={{
          position: 'absolute',
          left: `${mousePosition.x}px`,
          top: `${mousePosition.y}px`,
          width: `${dimensions.widthPx}px`,
          height: `${dimensions.depthPx}px`,
          pointerEvents: 'none',
        }}
      />
    )
  }

  return (
    <div class="placement-tool">
      <h3>Layout Editor</h3>
      <p class="instructions">
        Drag furniture items from the library onto the floor plan to place them.
      </p>

      <div
        class={`canvas-drop-zone ${isDraggingOver ? 'dragging-over' : ''}`}
        ref={canvasRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleBackgroundClick}
      >
        <ScreenAFloorplanCanvas
          floorPlan={floorPlan}
          referencePoints={floorPlan.referencePoints}
          onViewStateChange={setViewState}
        />
        
        <div 
          class="overlay-layer"
          style={{
            transform: `translate(${viewState.offsetX}px, ${viewState.offsetY}px) scale(${viewState.scale})`,
            transformOrigin: 'top left',
            pointerEvents: 'none',
          }}
        >
          {renderDragPreview()}
        </div>
        
        <div 
          class="interactive-layer"
          style={{
            transform: `translate(${viewState.offsetX}px, ${viewState.offsetY}px) scale(${viewState.scale})`,
            transformOrigin: 'top left',
          }}
        >
          {renderPlacedItems()}
        </div>
      </div>

      <div class="placement-stats">
        <span>{placedItems.length} item{placedItems.length !== 1 ? 's' : ''} placed</span>
      </div>

      <style>{`
        .placement-tool {
          flex: 1;
          display: flex;
          flex-direction: column;
          padding: 1rem;
        }
        .placement-tool h3 {
          margin-top: 0;
          margin-bottom: 0.5rem;
        }
        .instructions {
          margin: 0 0 1rem 0;
          color: #666;
          font-size: 0.875rem;
        }
        .canvas-drop-zone {
          position: relative;
          flex: 1;
          border: 2px dashed transparent;
          border-radius: 8px;
          overflow: hidden;
          transition: border-color 0.3s;
        }
        .canvas-drop-zone.dragging-over {
          border-color: #4CAF50;
          background-color: rgba(76, 175, 80, 0.05);
        }
        .overlay-layer {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
        }
        .interactive-layer {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: auto;
        }
        .drag-preview {
          background: rgba(76, 175, 80, 0.4);
          border: 2px dashed #4CAF50;
        }
        .placement-stats {
          margin-top: 1rem;
          padding: 0.75rem;
          background: #f5f5f5;
          border-radius: 4px;
          text-align: center;
          font-weight: 500;
        }
      `}</style>
    </div>
  )
}
