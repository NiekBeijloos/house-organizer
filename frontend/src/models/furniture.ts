// Shape configuration for L-shaped furniture
export interface LShapeConfig {
  vertical_leg: { x_mm: number; y_mm: number }
  horizontal_leg: { x_mm: number; y_mm: number }
  vertical_leg_position: 'left' | 'right' // position of vertical leg relative to horizontal leg
}

// FurnitureItem entity
export interface FurnitureItem {
  id: string
  name: string
  x_mm?: number // optional for L-shaped items (derived from shapeConfig)
  y_mm?: number // optional for L-shaped items (derived from shapeConfig)
  shape: 'rect' | 'round' | 'L' // explicit shape type
  shapeConfig?: LShapeConfig // required only when shape = 'L'
  imageUrl: string // svg or raster URL
  tags?: string[] // optional: for categorization
}

// UserFurnitureSet entity (collection of user-imported furniture)
export interface UserFurnitureSet {
  id: string // uuid
  name: string
  sourceFile?: string // filename or data URL
  items: FurnitureItem[]
  importedAt: string // ISO8601
}

// Validation rules
export function validateFurnitureItem(item: unknown): item is FurnitureItem {
  if (typeof item !== 'object' || item === null) return false

  const candidate = item as Partial<FurnitureItem>

  // For L-shaped items, x_mm and y_mm are optional (derived from shapeConfig)
  const requiresDimensions = candidate.shape !== 'L'
  
  const basicValidation = (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    (!requiresDimensions || (typeof candidate.x_mm === 'number' && candidate.x_mm > 0)) &&
    (!requiresDimensions || (typeof candidate.y_mm === 'number' && candidate.y_mm > 0)) &&
    typeof candidate.imageUrl === 'string' &&
    typeof candidate.shape === 'string' &&
    ['rect', 'round', 'L'].includes(candidate.shape) &&
    (candidate.tags === undefined || 
     (Array.isArray(candidate.tags) && candidate.tags.every((tag) => typeof tag === 'string')))
  )

  if (!basicValidation) return false

  // Validate shapeConfig for L-shaped furniture
  if (candidate.shape === 'L') {
    if (!candidate.shapeConfig) return false
    
    const config = candidate.shapeConfig
    
    if (!config.vertical_leg || !config.horizontal_leg) return false
    
    if (typeof config.vertical_leg.x_mm !== 'number' || config.vertical_leg.x_mm <= 0) return false
    if (typeof config.vertical_leg.y_mm !== 'number' || config.vertical_leg.y_mm <= 0) return false
    if (typeof config.horizontal_leg.x_mm !== 'number' || config.horizontal_leg.x_mm <= 0) return false
    if (typeof config.horizontal_leg.y_mm !== 'number' || config.horizontal_leg.y_mm <= 0) return false
    
    // Validate vertical_leg_position (optional, defaults to 'left')
    if (config.vertical_leg_position && 
        config.vertical_leg_position !== 'left' && 
        config.vertical_leg_position !== 'right') {
      return false
    }
    
    // Logical L-shape validation: horizontal leg extends further in X, vertical leg extends further in Y
    if (config.vertical_leg.y_mm < config.horizontal_leg.y_mm) return false
    if (config.horizontal_leg.x_mm < config.vertical_leg.x_mm) return false
  }

  return true
}

export function createUserFurnitureSet(
  name: string,
  items: FurnitureItem[],
  sourceFile?: string
): UserFurnitureSet {
  return {
    id: crypto.randomUUID(),
    name,
    sourceFile,
    items,
    importedAt: new Date().toISOString(),
  }
}
