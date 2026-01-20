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
  - width_mm: number
  - depth_mm: number
  - shape: string ("rect" | "round" | "L"; default "rect")
  - shapeConfig?: LShapeConfig (required when `shape = "L"`; omitted for `rect` and `round`)
  - height_mm: number (metadata only; not visualized in MVP)
  - imageUrl: string (svg or raster URL)
  - tags: string[]

- LShapeConfig
  - shape: "L"
  - vertical_leg: { width: number, height: number }
  - horizontal_leg: { width: number, height: number }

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
 - Imported furniture items must include `width_mm` and `depth_mm` as positive numbers. Optional `imageUrl` must be a valid HTTP/HTTPS or data URL.
 - If `shape` is `round`, `width_mm` and `depth_mm` are interpreted as the ellipse diameters (x and y). A circle is represented by `width_mm == depth_mm`.
 - If `shapeConfig.shape` is `"L"`, the following must hold:
   - `vertical_leg.width` > 0, `vertical_leg.height` > 0
   - `horizontal_leg.width` > 0, `horizontal_leg.height` > 0
   - `vertical_leg.height` >= `horizontal_leg.height` (horizontal leg thickness fits within vertical height)
   - `horizontal_leg.width` >= `vertical_leg.width` (vertical leg thickness fits within horizontal width)
   - The outer bounds of the footprint are derived as `outerWidth = horizontal_leg.width`, `outerHeight = vertical_leg.height`.


## State Transitions
- FloorPlan: uploaded → calibrated (after user sets scale) → editable
- Layout: draft → exported (export is a side-effect; layout remains editable)

## Notes
- The editor is 2D-only: `heightMm` is stored as metadata but not used for 3D visualization or stacking.
````
