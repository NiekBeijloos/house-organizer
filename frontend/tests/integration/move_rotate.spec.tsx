import { describe, it, expect, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/preact'
import { PlacedItemComponent } from '../../src/components/PlacedItem'
import { ScreenBPlacementTool } from '../../src/components/screens/ScreenB_PlacementTool'
import { rotatePlacedItem, movePlacedItem, getRotatedBoundingBox } from '../../src/services/transform'
import type { PlacedItem, FloorPlan } from '../../src/models/floorplan'
import type { FurnitureItem, UserFurnitureSet } from '../../src/models/furniture'

describe('Move and Rotate Integration Tests', () => {
  const mockFurniture: FurnitureItem = {
    id: 'furniture-1',
    name: 'Test Sofa',
    width_mm: 2000,
    depth_mm: 900,
    shape: 'rect',
    height_mm: 800,
    imageUrl: 'test.jpg',
    tags: ['seating'],
  }

  const mockPlacedItem: PlacedItem = {
    id: 'placed-1',
    furnitureId: 'furniture-1',
    xPx: 100,
    yPx: 100,
    rotationDeg: 0,
    widthPx: 80,
    depthPx: 36,
    createdAt: new Date().toISOString(),
  }

  const scaleFactor = 40 // 40 px/meter

  describe('Rotation Logic', () => {
    it('should rotate item by 90 degrees and update bounding box', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 90)
      
      expect(rotated.rotationDeg).toBe(90)
      expect(rotated.xPx).toBe(mockPlacedItem.xPx)
      expect(rotated.yPx).toBe(mockPlacedItem.yPx)
      
      const bbox = getRotatedBoundingBox(rotated)
      // After 90° rotation, width and height should swap
      expect(bbox.width).toBeCloseTo(mockPlacedItem.depthPx, 1)
      expect(bbox.height).toBeCloseTo(mockPlacedItem.widthPx, 1)
    })

    it('should maintain bounding box accuracy after multiple rotations', () => {
      let item = mockPlacedItem
      
      // Rotate 4 times by 90°
      for (let i = 0; i < 4; i++) {
        item = rotatePlacedItem(item, item.rotationDeg + 90)
      }
      
      expect(item.rotationDeg).toBe(0)
      
      const bbox = getRotatedBoundingBox(item)
      expect(bbox.width).toBeCloseTo(mockPlacedItem.widthPx, 1)
      expect(bbox.height).toBeCloseTo(mockPlacedItem.depthPx, 1)
    })

    it('should calculate correct footprint for 45-degree rotation', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 45)
      const bbox = getRotatedBoundingBox(rotated)
      
      // At 45°, bounding box should grow
      expect(bbox.width).toBeGreaterThan(mockPlacedItem.widthPx)
      expect(bbox.height).toBeGreaterThan(mockPlacedItem.depthPx)
      
      // Verify the calculation
      const expectedSize = (mockPlacedItem.widthPx + mockPlacedItem.depthPx) / Math.sqrt(2)
      expect(bbox.width).toBeCloseTo(expectedSize, 1)
      expect(bbox.height).toBeCloseTo(expectedSize, 1)
    })
  })

  describe('Move Logic', () => {
    it('should move item to new coordinates', () => {
      const moved = movePlacedItem(mockPlacedItem, 200, 150)
      
      expect(moved.xPx).toBe(200)
      expect(moved.yPx).toBe(150)
      expect(moved.rotationDeg).toBe(mockPlacedItem.rotationDeg)
    })

    it('should preserve rotation when moving', () => {
      const rotated = rotatePlacedItem(mockPlacedItem, 45)
      const moved = movePlacedItem(rotated, 300, 200)
      
      expect(moved.rotationDeg).toBe(45)
      expect(moved.xPx).toBe(300)
      expect(moved.yPx).toBe(200)
    })
  })

  describe('Combined Move and Rotate Operations', () => {
    it('should handle move then rotate sequence', () => {
      // Move
      let item = movePlacedItem(mockPlacedItem, 250, 180)
      expect(item.xPx).toBe(250)
      expect(item.yPx).toBe(180)
      
      // Rotate
      item = rotatePlacedItem(item, 90)
      expect(item.rotationDeg).toBe(90)
      expect(item.xPx).toBe(250) // Position should remain
      expect(item.yPx).toBe(180)
      
      // Check bounding box
      const bbox = getRotatedBoundingBox(item)
      expect(bbox.xMin).toBe(250)
      expect(bbox.yMin).toBe(180)
    })

    it('should handle rotate then move sequence', () => {
      // Rotate
      let item = rotatePlacedItem(mockPlacedItem, 45)
      expect(item.rotationDeg).toBe(45)
      
      // Move
      item = movePlacedItem(item, 300, 250)
      expect(item.xPx).toBe(300)
      expect(item.yPx).toBe(250)
      expect(item.rotationDeg).toBe(45) // Rotation preserved
    })

    it('should handle multiple move and rotate operations', () => {
      let item = mockPlacedItem
      
      // Move, rotate, move, rotate
      item = movePlacedItem(item, 150, 120)
      item = rotatePlacedItem(item, 90)
      item = movePlacedItem(item, 200, 160)
      item = rotatePlacedItem(item, 180)
      
      expect(item.xPx).toBe(200)
      expect(item.yPx).toBe(160)
      expect(item.rotationDeg).toBe(180)
    })
  })

  describe('Bounding Box Validation', () => {
    it('should maintain valid bounding box after rotation', () => {
      const rotations = [0, 45, 90, 135, 180, 225, 270, 315]
      
      rotations.forEach(angle => {
        const rotated = rotatePlacedItem(mockPlacedItem, angle)
        const bbox = getRotatedBoundingBox(rotated)
        
        // Bounding box should always be positive
        expect(bbox.width).toBeGreaterThan(0)
        expect(bbox.height).toBeGreaterThan(0)
        
        // Bounding box should contain the item
        expect(bbox.xMin).toBe(rotated.xPx)
        expect(bbox.yMin).toBe(rotated.yPx)
        expect(bbox.xMax).toBeGreaterThan(bbox.xMin)
        expect(bbox.yMax).toBeGreaterThan(bbox.yMin)
      })
    })

    it('should have correct bounding box size at cardinal angles', () => {
      // 0° and 180°
      const bbox0 = getRotatedBoundingBox(rotatePlacedItem(mockPlacedItem, 0))
      const bbox180 = getRotatedBoundingBox(rotatePlacedItem(mockPlacedItem, 180))
      expect(bbox0.width).toBeCloseTo(bbox180.width, 1)
      expect(bbox0.height).toBeCloseTo(bbox180.height, 1)
      
      // 90° and 270°
      const bbox90 = getRotatedBoundingBox(rotatePlacedItem(mockPlacedItem, 90))
      const bbox270 = getRotatedBoundingBox(rotatePlacedItem(mockPlacedItem, 270))
      expect(bbox90.width).toBeCloseTo(bbox270.width, 1)
      expect(bbox90.height).toBeCloseTo(bbox270.height, 1)
    })
  })

  describe('PlacedItem Component Integration', () => {
    let onMoveMock: (id: string, x: number, y: number) => void
    let onRotateMock: (id: string, rotation: number) => void
    let onSelectMock: (id: string) => void

    beforeEach(() => {
      onMoveMock = (id: string, x: number, y: number) => {
        // Mock function
      }
      onRotateMock = (id: string, rotation: number) => {
        // Mock function
      }
      onSelectMock = (id: string) => {
        // Mock function
      }
    })

    it('should render placed item with correct initial position', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onSelect={onSelectMock}
        />
      )
      
      const placedItem = container.querySelector('.placed-item')
      expect(placedItem).toBeTruthy()
      
      const style = (placedItem as HTMLElement).style
      expect(style.left).toBe('100px')
      expect(style.top).toBe('100px')
      expect(style.width).toBe('80px')
      expect(style.height).toBe('36px')
    })

    it('should show rotate button when selected', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )
      
      const rotateButton = container.querySelector('.rotate-button')
      expect(rotateButton).toBeTruthy()
    })

    it('should not show rotate button when not selected', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onSelect={onSelectMock}
          isSelected={false}
        />
      )
      
      const rotateButton = container.querySelector('.rotate-button')
      expect(rotateButton).toBeFalsy()
    })
  })

  describe('Real-world Scenarios', () => {
    it('should handle placing and adjusting a sofa in a room', () => {
      // Initial placement
      let sofa = mockPlacedItem
      
      // User places sofa in corner
      sofa = movePlacedItem(sofa, 50, 50)
      expect(sofa.xPx).toBe(50)
      expect(sofa.yPx).toBe(50)
      
      // User rotates to align with wall
      sofa = rotatePlacedItem(sofa, 90)
      expect(sofa.rotationDeg).toBe(90)
      
      // User fine-tunes position
      sofa = movePlacedItem(sofa, 55, 48)
      
      // Verify final state
      expect(sofa.xPx).toBe(55)
      expect(sofa.yPx).toBe(48)
      expect(sofa.rotationDeg).toBe(90)
      
      const bbox = getRotatedBoundingBox(sofa)
      expect(bbox.xMin).toBe(55)
      expect(bbox.yMin).toBe(48)
    })

    it('should handle rotating furniture to fit through a doorway', () => {
      // Table initially horizontal
      let table = mockPlacedItem
      
      // Rotate 45° to angle through door
      table = rotatePlacedItem(table, 45)
      const bbox45 = getRotatedBoundingBox(table)
      
      // Rotated bounding box should be larger
      expect(bbox45.width).toBeGreaterThan(mockPlacedItem.widthPx)
      
      // Rotate back to 0° once through
      table = rotatePlacedItem(table, 0)
      const bbox0 = getRotatedBoundingBox(table)
      
      expect(bbox0.width).toBeCloseTo(mockPlacedItem.widthPx, 1)
    })
  })

  describe('Performance and Precision', () => {
    it('should maintain precision through many operations', () => {
      let item = mockPlacedItem
      
      // Perform 100 small movements
      for (let i = 0; i < 100; i++) {
        item = movePlacedItem(item, item.xPx + 1, item.yPx + 1)
      }
      
      expect(item.xPx).toBe(mockPlacedItem.xPx + 100)
      expect(item.yPx).toBe(mockPlacedItem.yPx + 100)
    })

    it('should handle rapid rotation changes', () => {
      let item = mockPlacedItem
      
      // Rotate through full circle in 15° increments
      for (let i = 0; i < 24; i++) {
        item = rotatePlacedItem(item, item.rotationDeg + 15)
      }
      
      // Should complete full circle
      expect(item.rotationDeg).toBe(0)
    })
  })

  describe('Screen B Integration - Manipulate Placed Items', () => {
    let mockFloorPlan: FloorPlan
    let mockFurnitureSet: UserFurnitureSet
    let placedItems: PlacedItem[]
    let onItemPlacedMock: (item: PlacedItem) => void
    let onItemMovedMock: (id: string, x: number, y: number) => void
    let onItemRotatedMock: (id: string, rotation: number) => void
    let onItemSelectedMock: (id: string) => void

    beforeEach(() => {
      mockFloorPlan = {
        id: 'floorplan-1',
        sourceImageUrl: 'test-floorplan.jpg',
        scaleFactor: 40, // 40 px/meter
        metadata: {
          name: 'Test Floor Plan',
          uploadedAt: new Date().toISOString(),
        },
        referencePoints: [
          { xPx: 50, yPx: 50 },
          { xPx: 250, yPx: 50 },
        ],
      }

      mockFurnitureSet = {
        id: 'set-1',
        name: 'Living Room',
        items: [mockFurniture],
        importedAt: new Date().toISOString(),
      }

      placedItems = [mockPlacedItem]
      
      onItemPlacedMock = () => {}
      onItemMovedMock = () => {}
      onItemRotatedMock = () => {}
      onItemSelectedMock = () => {}
    })

    it('should allow dragging placed furniture while zoomed', async () => {
      let movedX = 0
      let movedY = 0
      
      onItemMovedMock = (id: string, x: number, y: number) => {
        movedX = x
        movedY = y
      }

      const { container } = render(
        <ScreenBPlacementTool
          floorPlan={mockFloorPlan}
          placedItems={placedItems}
          onItemPlaced={onItemPlacedMock}
          onItemMoved={onItemMovedMock}
          onItemRotated={onItemRotatedMock}
          selectedItemId={mockPlacedItem.id}
          onItemSelected={onItemSelectedMock}
          draggedFurniture={null}
          onDragEnd={() => {}}
          furnitureSets={[mockFurnitureSet]}
        />
      )

      const placedItemElement = container.querySelector('.placed-item')
      expect(placedItemElement).toBeTruthy()

      // Simulate dragging the item
      fireEvent.mouseDown(placedItemElement!, { clientX: 110, clientY: 110 })
      
      // Move mouse (simulating drag)
      fireEvent.mouseMove(window, { clientX: 150, clientY: 130 })
      fireEvent.mouseUp(window)

      await waitFor(() => {
        expect(movedX).toBeGreaterThan(0)
        expect(movedY).toBeGreaterThan(0)
      })
    })

    it('should allow rotating placed furniture after placement', async () => {
      let rotatedAngle = 0
      
      onItemRotatedMock = (id: string, rotation: number) => {
        rotatedAngle = rotation
      }

      const { container } = render(
        <ScreenBPlacementTool
          floorPlan={mockFloorPlan}
          placedItems={placedItems}
          onItemPlaced={onItemPlacedMock}
          onItemMoved={onItemMovedMock}
          onItemRotated={onItemRotatedMock}
          selectedItemId={mockPlacedItem.id}
          onItemSelected={onItemSelectedMock}
          draggedFurniture={null}
          onDragEnd={() => {}}
          furnitureSets={[mockFurnitureSet]}
        />
      )

      const rotateButton = container.querySelector('.rotate-button')
      expect(rotateButton).toBeTruthy()

      // Click rotate button
      fireEvent.click(rotateButton!)

      await waitFor(() => {
        expect(rotatedAngle).toBe(90)
      })
    })

    it('should maintain selection state when manipulating items', async () => {
      let selectedId = ''
      
      onItemSelectedMock = (id: string) => {
        selectedId = id
      }

      const { container } = render(
        <ScreenBPlacementTool
          floorPlan={mockFloorPlan}
          placedItems={placedItems}
          onItemPlaced={onItemPlacedMock}
          onItemMoved={onItemMovedMock}
          onItemRotated={onItemRotatedMock}
          selectedItemId={null}
          onItemSelected={onItemSelectedMock}
          draggedFurniture={null}
          onDragEnd={() => {}}
          furnitureSets={[mockFurnitureSet]}
        />
      )

      const placedItemElement = container.querySelector('.placed-item')
      
      // Click to select
      fireEvent.mouseDown(placedItemElement!)

      await waitFor(() => {
        expect(selectedId).toBe(mockPlacedItem.id)
      })
    })

    it('should handle keyboard shortcuts for rotation while selected', async () => {
      let rotatedAngle = 0
      
      onItemRotatedMock = (id: string, rotation: number) => {
        rotatedAngle = rotation
      }

      const { container } = render(
        <ScreenBPlacementTool
          floorPlan={mockFloorPlan}
          placedItems={placedItems}
          onItemPlaced={onItemPlacedMock}
          onItemMoved={onItemMovedMock}
          onItemRotated={onItemRotatedMock}
          selectedItemId={mockPlacedItem.id}
          onItemSelected={onItemSelectedMock}
          draggedFurniture={null}
          onDragEnd={() => {}}
          furnitureSets={[mockFurnitureSet]}
        />
      )

      const placedItemElement = container.querySelector('.placed-item')
      expect(placedItemElement).toBeTruthy()

      // Press 'R' key to rotate (rotates by 15°)
      fireEvent.keyDown(placedItemElement!, { key: 'r' })

      await waitFor(() => {
        expect(rotatedAngle).toBe(15)
      })
    })

    it('should deselect furniture when clicking the floorplan background', async () => {
      let selectedId = mockPlacedItem.id
      
      onItemSelectedMock = (id: string) => {
        selectedId = id
      }

      const { container } = render(
        <ScreenBPlacementTool
          floorPlan={mockFloorPlan}
          placedItems={placedItems}
          onItemPlaced={onItemPlacedMock}
          onItemMoved={onItemMovedMock}
          onItemRotated={onItemRotatedMock}
          selectedItemId={mockPlacedItem.id}
          onItemSelected={onItemSelectedMock}
          draggedFurniture={null}
          onDragEnd={() => {}}
          furnitureSets={[mockFurnitureSet]}
        />
      )

      // Initially selected
      expect(selectedId).toBe(mockPlacedItem.id)

      // Click the background (interactive-layer)
      const interactiveLayer = container.querySelector('.interactive-layer')
      fireEvent.click(interactiveLayer!)

      await waitFor(() => {
        expect(selectedId).toBe('')
      })
    })  })
})