import type { Layout, UserFurnitureSet } from '../models/furniture'

const KEYS = {
  USER_FURNITURE: 'userFurnitureSets',
  LAYOUTS: 'layouts'
}

export const storage = {
  getUserFurnitureSets(): UserFurnitureSet[] {
    try {
      const raw = localStorage.getItem(KEYS.USER_FURNITURE)
      return raw ? JSON.parse(raw) as UserFurnitureSet[] : []
    } catch (e) {
      console.error('Failed to read user furniture sets', e)
      return []
    }
  },
  saveUserFurnitureSets(sets: UserFurnitureSet[]) {
    localStorage.setItem(KEYS.USER_FURNITURE, JSON.stringify(sets))
  },
  getLayouts(): Layout[] {
    try {
      const raw = localStorage.getItem(KEYS.LAYOUTS)
      return raw ? JSON.parse(raw) as Layout[] : []
    } catch (e) {
      console.error('Failed to read layouts', e)
      return []
    }
  },
  saveLayouts(layouts: Layout[]) {
    localStorage.setItem(KEYS.LAYOUTS, JSON.stringify(layouts))
  }
}
