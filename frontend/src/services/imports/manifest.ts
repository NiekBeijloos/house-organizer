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
      if (typeof candidate.width_mm !== 'number' || candidate.width_mm <= 0) missing.push('width_mm')
      if (typeof candidate.depth_mm !== 'number' || candidate.depth_mm <= 0) missing.push('depth_mm')
      if (typeof candidate.height_mm !== 'number' || candidate.height_mm <= 0) missing.push('height_mm')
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
      if (item.width_mm <= 0 || item.depth_mm <= 0 || item.height_mm <= 0) {
        errors.push({
          line: index + 1,
          message: `Invalid dimensions at index ${index}: width_mm, depth_mm, and height_mm must be positive numbers`,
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
  const requiredFields = ['id', 'name', 'width_mm', 'depth_mm', 'height_mm', 'imageUrl', 'tags']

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

      if (field === 'width_mm' || field === 'depth_mm' || field === 'height_mm') {
        item[field] = parseFloat(value)
      } else if (field === 'tags') {
        item[field] = value.split(';').map((t) => t.trim())
      } else {
        item[field as keyof FurnitureItem] = value as never
      }
    })

    if (!validateFurnitureItem(item)) {
      errors.push({
        line: i + 1,
        message: `Invalid furniture item at row ${i + 1}: missing or invalid required fields`,
      })
    } else if (item.width_mm! <= 0 || item.depth_mm! <= 0 || item.height_mm! <= 0) {
      errors.push({
        line: i + 1,
        message: `Invalid dimensions at row ${i + 1}: width_mm, depth_mm, and height_mm must be positive numbers`,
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
