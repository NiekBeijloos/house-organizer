import { describe, it, expect } from 'vitest'
import { validateFurnitureItem } from '../../src/models/furniture'
import type { FurnitureItem } from '../../src/models/furniture'

describe('Furniture Model', () => {
  describe('validateFurnitureItem - basic validation', () => {
    it('should validate a standard rectangular furniture item', () => {
      const validItem: FurnitureItem = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: 2000,
        y_mm: 900,
        
        shape: 'rect',
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room'],
      }

      expect(validateFurnitureItem(validItem)).toBe(true)
    })

    it('should reject item with missing required fields', () => {
      const invalidItem = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: 2000,
        // missing y_mm
        
        shape: 'rect',
        imageUrl: 'https://example.com/sofa.png',
      }

      expect(validateFurnitureItem(invalidItem)).toBe(false)
    })

    it('should reject item with missing shape field', () => {
      const invalidItem = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: 2000,
        y_mm: 900,
        
        // missing shape
        imageUrl: 'https://example.com/sofa.png',
      }

      expect(validateFurnitureItem(invalidItem)).toBe(false)
    })

    it('should reject item with invalid shape value', () => {
      const invalidItem = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: 2000,
        y_mm: 900,
        
        shape: 'triangle', // Invalid shape
        imageUrl: 'https://example.com/sofa.png',
      }

      expect(validateFurnitureItem(invalidItem)).toBe(false)
    })

    it('should reject item with negative dimensions', () => {
      const invalidItem: Partial<FurnitureItem> = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: -2000,
        y_mm: 900,
        
        shape: 'rect',
        imageUrl: 'https://example.com/sofa.png',
      }

      expect(validateFurnitureItem(invalidItem)).toBe(false)
    })

    it('should reject item with zero dimensions', () => {
      const invalidItem: Partial<FurnitureItem> = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: 0,
        y_mm: 900,
        
        shape: 'rect',
        imageUrl: 'https://example.com/sofa.png',
      }

      expect(validateFurnitureItem(invalidItem)).toBe(false)
    })
  })

  describe('validateFurnitureItem - round shape validation', () => {
    it('should validate round furniture item', () => {
      const validRound: FurnitureItem = {
        id: 'table-1',
        name: 'Round Table',
        x_mm: 1200,
        y_mm: 1200,
        
        shape: 'round',
        imageUrl: 'https://example.com/table.png',
        tags: ['dining'],
      }

      expect(validateFurnitureItem(validRound)).toBe(true)
    })

    it('should validate elliptical furniture item', () => {
      const validEllipse: FurnitureItem = {
        id: 'table-2',
        name: 'Oval Table',
        x_mm: 1800,
        y_mm: 1000,
        
        shape: 'round',
        imageUrl: 'https://example.com/oval.png',
        tags: ['dining'],
      }

      expect(validateFurnitureItem(validEllipse)).toBe(true)
    })
  })

  describe('validateFurnitureItem - L-shaped footprint validation', () => {
    it('should validate L-shaped furniture with correct shapeConfig', () => {
      const validLShape: FurnitureItem = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
        },
        imageUrl: 'https://example.com/couch.png',
        tags: ['living-room'],
      }

      expect(validateFurnitureItem(validLShape)).toBe(true)
    })

    it('should reject L-shaped furniture missing shapeConfig', () => {
      const invalidLShape: Partial<FurnitureItem> = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        // missing shapeConfig
        imageUrl: 'https://example.com/couch.png',
      }

      expect(validateFurnitureItem(invalidLShape)).toBe(false)
    })

    it('should reject L-shaped furniture with missing vertical_leg', () => {
      const invalidLShape: any = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        shapeConfig: {
          // missing vertical_leg
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
        },
        imageUrl: 'https://example.com/couch.png',
      }

      expect(validateFurnitureItem(invalidLShape)).toBe(false)
    })

    it('should reject L-shaped furniture with missing horizontal_leg', () => {
      const invalidLShape: any = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 2500 },
          // missing horizontal_leg
        },
        imageUrl: 'https://example.com/couch.png',
      }

      expect(validateFurnitureItem(invalidLShape)).toBe(false)
    })

    it('should reject L-shaped furniture with invalid leg dimensions', () => {
      const invalidLShape: any = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 0, y_mm: 2500 }, // x_mm = 0
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
        },
        imageUrl: 'https://example.com/couch.png',
      }

      expect(validateFurnitureItem(invalidLShape)).toBe(false)
    })

    it('should reject L-shaped furniture with negative leg dimensions', () => {
      const invalidLShape: any = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: -900, y_mm: 2500 },
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
        },
        imageUrl: 'https://example.com/couch.png',
      }

      expect(validateFurnitureItem(invalidLShape)).toBe(false)
    })

    it('should reject L-shaped furniture with invalid outer bounds (vertical_leg.y_mm < horizontal_leg.y_mm)', () => {
      const invalidLShape: any = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 900, y_mm: 800 }, // y_mm < horizontal_leg.y_mm
          horizontal_leg: { x_mm: 3000, y_mm: 900 },
        },
        imageUrl: 'https://example.com/couch.png',
      }

      expect(validateFurnitureItem(invalidLShape)).toBe(false)
    })

    it('should reject L-shaped furniture with invalid outer bounds (horizontal_leg.x_mm < vertical_leg.x_mm)', () => {
      const invalidLShape: any = {
        id: 'couch-1',
        name: 'L-Shape Couch',
        
        shape: 'L',
        shapeConfig: {
          vertical_leg: { x_mm: 1000, y_mm: 2500 },
          horizontal_leg: { x_mm: 800, y_mm: 900 }, // x_mm < vertical_leg.x_mm
        },
        imageUrl: 'https://example.com/couch.png',
      }

      expect(validateFurnitureItem(invalidLShape)).toBe(false)
    })
  })

  describe('validateFurnitureItem - edge cases', () => {
    it('should handle null input', () => {
      expect(validateFurnitureItem(null)).toBe(false)
    })

    it('should handle undefined input', () => {
      expect(validateFurnitureItem(undefined)).toBe(false)
    })

    it('should handle non-object input', () => {
      expect(validateFurnitureItem('not an object')).toBe(false)
      expect(validateFurnitureItem(123)).toBe(false)
      expect(validateFurnitureItem(true)).toBe(false)
    })

    it('should validate optional tags field', () => {
      const itemWithoutTags: FurnitureItem = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: 2000,
        y_mm: 900,
        
        shape: 'rect',
        imageUrl: 'https://example.com/sofa.png',
      }

      expect(validateFurnitureItem(itemWithoutTags)).toBe(true)
    })

    it('should reject invalid tags array', () => {
      const invalidItem = {
        id: 'sofa-1',
        name: 'Test Sofa',
        x_mm: 2000,
        y_mm: 900,
        
        shape: 'rect',
        imageUrl: 'https://example.com/sofa.png',
        tags: [1, 2, 3], // Numbers instead of strings
      }

      expect(validateFurnitureItem(invalidItem)).toBe(false)
    })
  })
})

