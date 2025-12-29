import type { FurnitureItem, UserFurnitureSet } from '../../models/furniture'

export function validateFurnitureRecord(obj: any): { ok: boolean; errors?: string[] } {
  const errors: string[] = []
  if (!obj) return { ok: false, errors: ['empty record'] }
  if (!obj.id) errors.push('missing id')
  if (!obj.name) errors.push('missing name')
  if (obj.footprintWidthMm == null || Number.isNaN(Number(obj.footprintWidthMm))) errors.push('invalid footprintWidthMm')
  if (obj.footprintDepthMm == null || Number.isNaN(Number(obj.footprintDepthMm))) errors.push('invalid footprintDepthMm')
  return { ok: errors.length === 0, errors: errors.length ? errors : undefined }
}

export function parseJsonManifest(content: string, name = 'import'): { set?: UserFurnitureSet; errors?: string[] } {
  try {
    const parsed = JSON.parse(content)
    const items: FurnitureItem[] = Array.isArray(parsed) ? parsed : parsed.items || []
    const errors: string[] = []
    const valid: FurnitureItem[] = []
    items.forEach((it: any, idx: number) => {
      const r = validateFurnitureRecord(it)
      if (r.ok) valid.push({
        id: String(it.id),
        name: String(it.name),
        footprintWidthMm: Number(it.footprintWidthMm),
        footprintDepthMm: Number(it.footprintDepthMm),
        heightMm: it.heightMm ? Number(it.heightMm) : undefined,
        icon: it.icon
      })
      else errors.push(`item[${idx}]: ${r.errors!.join(', ')}`)
    })
    if (errors.length) return { errors }
    const set: UserFurnitureSet = { id: `${Date.now()}`, name, items: valid, importedAt: new Date().toISOString() }
    return { set }
  } catch (e: any) {
    return { errors: [String(e.message || e)] }
  }
}

export function parseCsvManifest(content: string, name = 'import'): { set?: UserFurnitureSet; errors?: string[] } {
  // very small CSV parser: header line then rows
  const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  if (lines.length < 2) return { errors: ['CSV must contain header and at least one row'] }
  const header = lines[0].split(',').map(h => h.trim())
  const items: any[] = []
  const errors: string[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',')
    const obj: any = {}
    for (let j = 0; j < header.length; j++) {
      obj[header[j]] = cols[j] ? cols[j].trim() : ''
    }
    const r = validateFurnitureRecord(obj)
    if (r.ok) items.push(obj)
    else errors.push(`row ${i}: ${r.errors!.join(', ')}`)
  }
  if (errors.length) return { errors }
  // map to FurnitureItem
  const valid = items.map((it: any) => ({
    id: String(it.id),
    name: String(it.name),
    footprintWidthMm: Number(it.footprintWidthMm),
    footprintDepthMm: Number(it.footprintDepthMm),
    heightMm: it.heightMm ? Number(it.heightMm) : undefined,
    icon: it.icon
  }))
  const set: UserFurnitureSet = { id: `${Date.now()}`, name, items: valid, importedAt: new Date().toISOString() }
  return { set }
}
