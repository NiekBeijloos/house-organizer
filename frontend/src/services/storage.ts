import type { FloorPlan, Layout } from '../models/floorplan'
import type { UserFurnitureSet } from '../models/furniture'

const STORAGE_KEYS = {
  FURNITURE_SETS: 'userFurnitureSets',
  LAYOUTS: 'layouts',
  FLOORPLANS: 'floorplans',
} as const

// Storage service for persisting data to localStorage
class StorageService {
  // User Furniture Sets
  saveUserFurnitureSet(set: UserFurnitureSet): void {
    const sets = this.getUserFurnitureSets()
    const existingIndex = sets.findIndex((s) => s.id === set.id)

    if (existingIndex >= 0) {
      sets[existingIndex] = set
    } else {
      sets.push(set)
    }

    localStorage.setItem(STORAGE_KEYS.FURNITURE_SETS, JSON.stringify(sets))
  }

  getUserFurnitureSets(): UserFurnitureSet[] {
    const data = localStorage.getItem(STORAGE_KEYS.FURNITURE_SETS)
    return data ? JSON.parse(data) : []
  }

  deleteUserFurnitureSet(id: string): void {
    const sets = this.getUserFurnitureSets().filter((s) => s.id !== id)
    localStorage.setItem(STORAGE_KEYS.FURNITURE_SETS, JSON.stringify(sets))
  }

  // Layouts
  saveLayout(layout: Layout): void {
    const layouts = this.getLayouts()
    const existingIndex = layouts.findIndex((l) => l.id === layout.id)

    if (existingIndex >= 0) {
      layouts[existingIndex] = layout
    } else {
      layouts.push(layout)
    }

    localStorage.setItem(STORAGE_KEYS.LAYOUTS, JSON.stringify(layouts))
  }

  getLayouts(): Layout[] {
    const data = localStorage.getItem(STORAGE_KEYS.LAYOUTS)
    return data ? JSON.parse(data) : []
  }

  getLayout(id: string): Layout | null {
    const layouts = this.getLayouts()
    return layouts.find((l) => l.id === id) || null
  }

  deleteLayout(id: string): void {
    const layouts = this.getLayouts().filter((l) => l.id !== id)
    localStorage.setItem(STORAGE_KEYS.LAYOUTS, JSON.stringify(layouts))
  }

  // FloorPlans
  saveFloorPlan(floorPlan: FloorPlan): void {
    const floorPlans = this.getFloorPlans()
    const existingIndex = floorPlans.findIndex((f) => f.id === floorPlan.id)

    if (existingIndex >= 0) {
      floorPlans[existingIndex] = floorPlan
    } else {
      floorPlans.push(floorPlan)
    }

    localStorage.setItem(STORAGE_KEYS.FLOORPLANS, JSON.stringify(floorPlans))
  }

  getFloorPlans(): FloorPlan[] {
    const data = localStorage.getItem(STORAGE_KEYS.FLOORPLANS)
    return data ? JSON.parse(data) : []
  }

  getFloorPlan(id: string): FloorPlan | null {
    const floorPlans = this.getFloorPlans()
    return floorPlans.find((f) => f.id === id) || null
  }

  deleteFloorPlan(id: string): void {
    const floorPlans = this.getFloorPlans().filter((f) => f.id !== id)
    localStorage.setItem(STORAGE_KEYS.FLOORPLANS, JSON.stringify(floorPlans))
  }

  // Clear all data
  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key)
    })
  }
}

export const storageService = new StorageService()
