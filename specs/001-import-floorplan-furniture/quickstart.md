````markdown
# Quickstart: Import Floorplan & Furniture (local dev)

Prereq: Node.js 18+ and `pnpm` or `npm` installed.

1. Install dependencies

```bash
pnpm install
# or
npm install
```

2. Start dev server

```bash
pnpm dev
# or
npm run dev
```

3. Open app in browser (typically http://localhost:5173)

4. Try the primary flow
- Upload a floor-plan image (`File → Upload`).
- Set scale: click two reference points on the image and enter the real-world distance.
- Open furniture library and drag an item onto the plan.
- Move and rotate the item; export snapshot via `Export → PNG`.

Notes: the editor uses three screens: (A) Upload & Scale — use pan/zoom for pixel-accurate reference point placement; (B) Layout & Furniture Import — drag items from the side-panel and continue to zoom/pan while editing; (C) Export — finalize and export snapshot and metadata.

4b. Import custom furniture
- Open `Library → Import` and select a JSON or CSV manifest file following the `public/furniture-template.*` format.
- The app validates the manifest, reports any invalid records, and adds valid items to the library under "User Imports".
- Imported sets persist in `localStorage` and are available across sessions; use `Library → Export` to download the manifest.

L-shaped couch footprints:
- Furniture shapes:
	- `shape: "rect"`: uses `width_mm` × `depth_mm`.
	- `shape: "round"`: uses `width_mm` and `depth_mm` as ellipse diameters (a circle has `width_mm == depth_mm`).
	- `shape: "L"`: include `shapeConfig` (below).

- To define an L-shaped couch (or other L-shaped furniture), set `shape` to `"L"` and include a `shapeConfig` object on the furniture item:

	```json
	{
		"shape": "L",
		"vertical_leg": { "width": 40, "height": 120 },
		"horizontal_leg": { "width": 100, "height": 40 }
	}
	```

	The L footprint is treated as the union of these two legs sharing a corner; outer bounds are derived from `horizontal_leg.width` and `vertical_leg.height`.

5. Run tests

```bash
pnpm test
# or
npm test
```

Notes:
- This feature is a frontend-only static SPA. Local persistence uses `localStorage` and file export/import.
- The app is 2D-only; height is stored as metadata but not visualized.
 - Example manifests: `public/furniture-template.json` and `public/furniture-template.csv` are provided as templates. Imported manifests should follow the documented JSON schema and include at minimum `id`, `name`, `width_mm`, and `depth_mm` (optional `height_mm`, `imageUrl`, `metadata`).
````
