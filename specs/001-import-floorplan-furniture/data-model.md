````markdown
# Data Model: Import Floorplan & Furniture

## Entities

- FloorPlan
  - id: string (uuid)
  - sourceImage: string (path or data URL)
  - widthPx: integer
  - heightPx: integer
  - scaleFactor: number (px → meters) — nullable until user sets scale
  - referencePoints: [{ xPx: number, yPx: number, label?: string }]
  - metadata: { uploadedAt: ISO8601, name?: string }

- FurnitureItem
  - id: string
  - name: string
  - footprintWidthMm: number
  - footprintDepthMm: number
  - heightMm: number (metadata only; not visualized in MVP)
  - icon: string (svg or raster URL)
  - tags: string[]

- PlacedItem
  - id: string (uuid)
  - furnitureId: string (FK → FurnitureItem)
  - xPx: number
  - yPx: number
  - rotationDeg: number (0–359)
  - widthPx: number
  - depthPx: number
  - createdAt: ISO8601

- Layout
  - id: string
  - floorPlanId: string (FK → FloorPlan)
  - placedItems: PlacedItem[]
  - name?: string
  - createdAt: ISO8601

- UserFurnitureSet
  - id: string (uuid)
  - name: string
  - sourceFile?: string (filename or data URL)
  - items: FurnitureItem[]
  - importedAt: ISO8601

## Validation Rules
- `scaleFactor` must be a positive number when present.
- `PlacedItem.widthPx` and `depthPx` are derived from the referenced `FurnitureItem` and the active `FloorPlan.scaleFactor`.
- Coordinates (`xPx`, `yPx`) must be within floor plan bounds (0 ≤ x ≤ widthPx, 0 ≤ y ≤ heightPx).
- Imported furniture items must include `footprintWidthMm` and `footprintDepthMm` as positive numbers. Optional `icon` URLs must be valid HTTP/HTTPS or data URLs.


## State Transitions
- FloorPlan: uploaded → calibrated (after user sets scale) → editable
- Layout: draft → exported (export is a side-effect; layout remains editable)

## Notes
- The editor is 2D-only: `heightMm` is stored as metadata but not used for 3D visualization or stacking.
````
