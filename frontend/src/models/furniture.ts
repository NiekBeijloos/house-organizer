// Shape configuration for L-shaped furniture
export interface LShapeConfig {
  vertical_leg: { width: number; height: number }
  horizontal_leg: { width: number; height: number }
}

// FurnitureItem entity
export interface FurnitureItem {
  id: string
  name: string
  width_mm: number
  depth_mm: number
  shape: 'rect' | 'round' | 'L' // explicit shape type
  shapeConfig?: LShapeConfig // required only when shape = 'L'
  height_mm: number // metadata only; not visualized in MVP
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

  const basicValidation = (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.width_mm === 'number' &&
    candidate.width_mm > 0 &&
    typeof candidate.depth_mm === 'number' &&
    candidate.depth_mm > 0 &&
    typeof candidate.height_mm === 'number' &&
    candidate.height_mm > 0 &&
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
    
    if (typeof config.vertical_leg.width !== 'number' || config.vertical_leg.width <= 0) return false
    if (typeof config.vertical_leg.height !== 'number' || config.vertical_leg.height <= 0) return false
    if (typeof config.horizontal_leg.width !== 'number' || config.horizontal_leg.width <= 0) return false
    if (typeof config.horizontal_leg.height !== 'number' || config.horizontal_leg.height <= 0) return false
    
    // Leg dimensions must not exceed outer bounds
    if (config.vertical_leg.width > candidate.width_mm) return false
    if (config.vertical_leg.height > candidate.depth_mm) return false
    if (config.horizontal_leg.width > candidate.width_mm) return false
    if (config.horizontal_leg.height > candidate.depth_mm) return false
    
    // Outer bounds validation: vertical_leg.height >= horizontal_leg.height, horizontal_leg.width >= vertical_leg.width
    if (config.vertical_leg.height < config.horizontal_leg.height) return false
    if (config.horizontal_leg.width < config.vertical_leg.width) return false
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
