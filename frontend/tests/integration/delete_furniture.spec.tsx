import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/preact'
import { PlacedItemComponent } from '../../src/components/PlacedItem'
import type { PlacedItem } from '../../src/models/floorplan'
import type { FurnitureItem } from '../../src/models/furniture'

describe('Delete Furniture Integration Tests', () => {
  const mockFurniture: FurnitureItem = {
    id: 'furniture-1',
    name: 'Test Chair',
    x_mm: 600,
    y_mm: 600,
    shape: 'rect',
    imageUrl: 'test.jpg',
    tags: ['dining'],
  }

  const mockPlacedItem: PlacedItem = {
    id: 'placed-1',
    furnitureId: 'furniture-1',
    xPx: 100,
    yPx: 100,
    widthPx: 30,
    depthPx: 30,
    rotationDeg: 0,
    createdAt: new Date().toISOString(),
  }

  const scaleFactor = 50 // 50 px/m

  let onMoveMock: ReturnType<typeof vi.fn>
  let onRotateMock: ReturnType<typeof vi.fn>
  let onDeleteMock: ReturnType<typeof vi.fn>
  let onSelectMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    onMoveMock = vi.fn()
    onRotateMock = vi.fn()
    onDeleteMock = vi.fn()
    onSelectMock = vi.fn()
  })

  describe('Delete via Keyboard', () => {
    it('should delete item when Delete key is pressed', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const placedItem = container.querySelector('.placed-item') as HTMLElement
      expect(placedItem).toBeTruthy()

      // Simulate Delete key press
      fireEvent.keyDown(placedItem, { key: 'Delete' })

      expect(onDeleteMock).toHaveBeenCalledWith(mockPlacedItem.id)
      expect(onDeleteMock).toHaveBeenCalledTimes(1)
    })

    it('should delete item when Backspace key is pressed', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const placedItem = container.querySelector('.placed-item') as HTMLElement
      expect(placedItem).toBeTruthy()

      // Simulate Backspace key press
      fireEvent.keyDown(placedItem, { key: 'Backspace' })

      expect(onDeleteMock).toHaveBeenCalledWith(mockPlacedItem.id)
      expect(onDeleteMock).toHaveBeenCalledTimes(1)
    })

    it('keyboard delete requires item to have focus', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={false}
        />
      )

      const placedItem = container.querySelector('.placed-item') as HTMLElement
      expect(placedItem).toBeTruthy()

      // Without focus/selection, the keydown doesn't work in jsdom
      // This test verifies that the element needs to be focused
      fireEvent.keyDown(placedItem, { key: 'Delete' })

      // In jsdom, the event doesn't fire without proper focus
      expect(onDeleteMock).not.toHaveBeenCalled()
    })
  })

  describe('Delete via Button', () => {
    it('should show delete button when item is selected', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const deleteButton = container.querySelector('.delete-button') as HTMLElement
      expect(deleteButton).toBeTruthy()
      expect(deleteButton.textContent).toBe('×')
    })

    it('should not show delete button when item is not selected', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={false}
        />
      )

      const deleteButton = container.querySelector('.delete-button')
      expect(deleteButton).toBeNull()
    })

    it('should delete item when delete button is clicked', () => {
      const { container } = render(
        <PlacedItemComponent
          item={mockPlacedItem}
          furniture={mockFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const deleteButton = container.querySelector('.delete-button') as HTMLElement
      expect(deleteButton).toBeTruthy()

      // Click the delete button
      fireEvent.click(deleteButton)

      expect(onDeleteMock).toHaveBeenCalledWith(mockPlacedItem.id)
      expect(onDeleteMock).toHaveBeenCalledTimes(1)
    })

    it('should not propagate click event when delete button is clicked', () => {
      const onItemClick = vi.fn()
      
      // Wrap in a parent element to test event propagation
      const ParentWrapper = () => (
        <div onClick={onItemClick}>
          <PlacedItemComponent
            item={mockPlacedItem}
            furniture={mockFurniture}
            scaleFactor={scaleFactor}
            onMove={onMoveMock}
            onRotate={onRotateMock}
            onDelete={onDeleteMock}
            onSelect={onSelectMock}
            isSelected={true}
          />
        </div>
      )
      
      const { container } = render(<ParentWrapper />)

      const deleteButton = container.querySelector('.delete-button') as HTMLElement
      fireEvent.click(deleteButton)

      expect(onDeleteMock).toHaveBeenCalledTimes(1)
      // The parent click should not be triggered due to stopPropagation
      expect(onItemClick).not.toHaveBeenCalled()
    })
  })

  describe('Delete L-shaped Furniture', () => {
    const lShapeFurniture: FurnitureItem = {
      id: 'l-couch-1',
      name: 'L-Shape Couch',
      x_mm: 2500,
      y_mm: 2500,
      shape: 'L',
      shapeConfig: {
        vertical_leg: { x_mm: 800, y_mm: 2500 },
        horizontal_leg: { x_mm: 2500, y_mm: 800 },
        vertical_leg_position: 'left',
      },
      imageUrl: 'test.jpg',
      tags: ['living-room'],
    }

    const lShapePlacedItem: PlacedItem = {
      id: 'placed-l-1',
      furnitureId: 'l-couch-1',
      xPx: 200,
      yPx: 200,
      widthPx: 125,
      depthPx: 125,
      rotationDeg: 0,
      createdAt: new Date().toISOString(),
    }

    it('should delete L-shaped furniture via keyboard', () => {
      const { container } = render(
        <PlacedItemComponent
          item={lShapePlacedItem}
          furniture={lShapeFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const placedItem = container.querySelector('.placed-item') as HTMLElement
      expect(placedItem).toBeTruthy()

      fireEvent.keyDown(placedItem, { key: 'Delete' })

      expect(onDeleteMock).toHaveBeenCalledWith(lShapePlacedItem.id)
    })

    it('should delete L-shaped furniture via button', () => {
      const { container } = render(
        <PlacedItemComponent
          item={lShapePlacedItem}
          furniture={lShapeFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const deleteButton = container.querySelector('.delete-button') as HTMLElement
      expect(deleteButton).toBeTruthy()

      fireEvent.click(deleteButton)

      expect(onDeleteMock).toHaveBeenCalledWith(lShapePlacedItem.id)
    })
  })

  describe('Delete Round Furniture', () => {
    const roundFurniture: FurnitureItem = {
      id: 'round-table-1',
      name: 'Round Table',
      x_mm: 1200,
      y_mm: 1200,
      shape: 'round',
      imageUrl: 'test.jpg',
      tags: ['dining'],
    }

    const roundPlacedItem: PlacedItem = {
      id: 'placed-round-1',
      furnitureId: 'round-table-1',
      xPx: 150,
      yPx: 150,
      widthPx: 60,
      depthPx: 60,
      rotationDeg: 0,
      createdAt: new Date().toISOString(),
    }

    it('should delete round furniture via keyboard', () => {
      const { container } = render(
        <PlacedItemComponent
          item={roundPlacedItem}
          furniture={roundFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const placedItem = container.querySelector('.placed-item') as HTMLElement
      expect(placedItem).toBeTruthy()

      fireEvent.keyDown(placedItem, { key: 'Backspace' })

      expect(onDeleteMock).toHaveBeenCalledWith(roundPlacedItem.id)
    })

    it('should delete round furniture via button', () => {
      const { container } = render(
        <PlacedItemComponent
          item={roundPlacedItem}
          furniture={roundFurniture}
          scaleFactor={scaleFactor}
          onMove={onMoveMock}
          onRotate={onRotateMock}
          onDelete={onDeleteMock}
          onSelect={onSelectMock}
          isSelected={true}
        />
      )

      const deleteButton = container.querySelector('.delete-button') as HTMLElement
      expect(deleteButton).toBeTruthy()

      fireEvent.click(deleteButton)

      expect(onDeleteMock).toHaveBeenCalledWith(roundPlacedItem.id)
    })
  })
})
