// FurnitureItem entity
export interface FurnitureItem {
  id: string
  name: string
  width_mm: number
  depth_mm: number
  height_mm: number // metadata only; not visualized in MVP
  imageUrl: string // svg or raster URL
  tags: string[]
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

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.width_mm === 'number' &&
    candidate.width_mm > 0 &&
    typeof candidate.depth_mm === 'number' &&
    candidate.depth_mm > 0 &&
    typeof candidate.height_mm === 'number' &&
    candidate.height_mm > 0 &&
    typeof candidate.imageUrl === 'string' &&
    Array.isArray(candidate.tags)
  )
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
