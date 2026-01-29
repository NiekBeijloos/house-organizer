import type { FurnitureItem } from '../../models/furniture'
import { validateFurnitureItem } from '../../models/furniture'

export interface ValidationError {
  line?: number
  field?: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
  items: FurnitureItem[]
}

// Validate JSON manifest
export function validateJSONManifest(jsonData: unknown): ValidationResult {
  const errors: ValidationError[] = []
  const items: FurnitureItem[] = []

  if (!Array.isArray(jsonData)) {
    errors.push({
      message: 'JSON manifest must be an array of furniture items',
    })
    return { valid: false, errors, items }
  }

  jsonData.forEach((item, index) => {
    if (!validateFurnitureItem(item)) {
      // Detailed error reporting
      const candidate = item as Partial<FurnitureItem>
      const missing: string[] = []
      
      if (typeof candidate.id !== 'string') missing.push('id')
      if (typeof candidate.name !== 'string') missing.push('name')
      
      // For L-shaped items, x_mm and y_mm are optional (derived from shapeConfig)
      const requiresDimensions = candidate.shape !== 'L'
      if (requiresDimensions) {
        if (typeof candidate.x_mm !== 'number' || candidate.x_mm <= 0) missing.push('x_mm')
        if (typeof candidate.y_mm !== 'number' || candidate.y_mm <= 0) missing.push('y_mm')
      }
      
      if (typeof candidate.imageUrl !== 'string') missing.push('imageUrl')
      if (candidate.tags !== undefined && (!Array.isArray(candidate.tags) || !candidate.tags.every((tag) => typeof tag === 'string'))) {
        missing.push('tags (must be array of strings if provided)')
      }
      
      errors.push({
        line: index + 1,
        message: `Invalid furniture item at index ${index}: missing or invalid fields: ${missing.join(', ')}`,
      })
    } else {
      // Additional validation
      const requiresDimensions = item.shape !== 'L'
      if (requiresDimensions && (item.x_mm! <= 0 || item.y_mm! <= 0)) {
        errors.push({
          line: index + 1,
          message: `Invalid dimensions at index ${index}: x_mm and y_mm must be positive numbers`,
        })
      } else if (
        item.imageUrl &&
        !item.imageUrl.match(/^(https?:\/\/|data:)/)
      ) {
        errors.push({
          line: index + 1,
          field: 'imageUrl',
          message: `Invalid imageUrl at index ${index}: must be a valid HTTP/HTTPS or data URL`,
        })
      } else {
        items.push(item)
      }
    }
  })

  return {
    valid: errors.length === 0,
    errors,
    items,
  }
}

// Parse and validate CSV manifest
export function validateCSVManifest(csvText: string): ValidationResult {
  const errors: ValidationError[] = []
  const items: FurnitureItem[] = []

  const lines = csvText.split('\n').filter((line) => line.trim() !== '')

  if (lines.length === 0) {
    errors.push({ message: 'CSV file is empty' })
    return { valid: false, errors, items }
  }

  // Parse header
  const header = lines[0].split(',').map((h) => h.trim())
  const requiredFields = ['id', 'name', 'imageUrl', 'tags', 'shape']

  const missingFields = requiredFields.filter((field) => !header.includes(field))
  if (missingFields.length > 0) {
    errors.push({
      line: 1,
      message: `Missing required fields in CSV header: ${missingFields.join(', ')}`,
    })
    return { valid: false, errors, items }
  }

  // Parse data rows
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    const values = line.split(',').map((v) => v.trim())

    if (values.length !== header.length) {
      errors.push({
        line: i + 1,
        message: `Row ${i + 1} has ${values.length} columns, expected ${header.length}`,
      })
      continue
    }

    const item: Partial<FurnitureItem> = {}
    header.forEach((field, index) => {
      const value = values[index]

      if (field === 'x_mm' || field === 'y_mm') {
        const parsed = parseFloat(value)
        if (!isNaN(parsed) && parsed > 0) {
          item[field] = parsed
        }
      } else if (field === 'vertical_leg_x_mm' || field === 'vertical_leg_y_mm' || 
                 field === 'horizontal_leg_x_mm' || field === 'horizontal_leg_y_mm') {
        // Handle L-shape config fields
        const parsed = parseFloat(value)
        if (!isNaN(parsed) && parsed > 0) {
          if (!item.shapeConfig) {
            item.shapeConfig = { 
              vertical_leg: { x_mm: 0, y_mm: 0 }, 
              horizontal_leg: { x_mm: 0, y_mm: 0 },
              vertical_leg_position: 'left'
            }
          }
          if (field === 'vertical_leg_x_mm') item.shapeConfig.vertical_leg.x_mm = parsed
          else if (field === 'vertical_leg_y_mm') item.shapeConfig.vertical_leg.y_mm = parsed
          else if (field === 'horizontal_leg_x_mm') item.shapeConfig.horizontal_leg.x_mm = parsed
          else if (field === 'horizontal_leg_y_mm') item.shapeConfig.horizontal_leg.y_mm = parsed
        }
      } else if (field === 'vertical_leg_position') {
        // Handle vertical_leg_position field
        if (value === 'left' || value === 'right') {
          if (!item.shapeConfig) {
            item.shapeConfig = { 
              vertical_leg: { x_mm: 0, y_mm: 0 }, 
              horizontal_leg: { x_mm: 0, y_mm: 0 },
              vertical_leg_position: value
            }
          } else {
            item.shapeConfig.vertical_leg_position = value
          }
        }
      } else if (field === 'tags') {
        item[field] = value.split(';').map((t) => t.trim()).filter((t) => t.length > 0)
      } else if (field === 'shape') {
        if (value === 'rect' || value === 'round' || value === 'L') {
          item[field] = value
        }
      } else {
        item[field as keyof FurnitureItem] = value as never
      }
    })

    if (!validateFurnitureItem(item)) {
      errors.push({
        line: i + 1,
        message: `Invalid furniture item at row ${i + 1}: missing or invalid required fields`,
      })
    } else if (
      // Validate dimensions for non-L shapes (L-shapes use shapeConfig)
      item.shape !== 'L' && 
      (item.x_mm! <= 0 || item.y_mm! <= 0)
    ) {
      errors.push({
        line: i + 1,
        message: `Invalid dimensions at row ${i + 1}: x_mm and y_mm must be positive numbers`,
      })
    } else if (item.imageUrl && !item.imageUrl.match(/^(https?:\/\/|data:)/)) {
      errors.push({
        line: i + 1,
        field: 'imageUrl',
        message: `Invalid imageUrl at row ${i + 1}: must be a valid HTTP/HTTPS or data URL`,
      })
    } else {
      items.push(item as FurnitureItem)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    items,
  }
}

// Import furniture from file
export async function importFurnitureFromFile(file: File): Promise<ValidationResult> {
  const text = await file.text()

  if (file.name.endsWith('.json')) {
    try {
      const jsonData = JSON.parse(text)
      return validateJSONManifest(jsonData)
    } catch (error) {
      return {
        valid: false,
        errors: [{ message: `Invalid JSON: ${(error as Error).message}` }],
        items: [],
      }
    }
  } else if (file.name.endsWith('.csv')) {
    return validateCSVManifest(text)
  } else {
    return {
      valid: false,
      errors: [{ message: 'Unsupported file format. Please use .json or .csv' }],
      items: [],
    }
  }
}
