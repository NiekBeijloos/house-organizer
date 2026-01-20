````markdown
# Research: Implementation choices for Import Floorplan & Furniture

## Decision: Language & Tooling
- Decision: Use TypeScript (5.x) with Vite for dev tooling and bundling.
- Rationale: Type safety reduces bugs in scaling/transform math; Vite provides fast local dev and small default bundles.
- Alternatives considered: Plain JavaScript (smaller dev overhead) — rejected for maintainability; full framework (Next.js) — rejected as overkill for static SPA.

## Decision: UI framework
- Decision: Use Preact (or React if Preact integration proves costly) for a minimal component model.
- Rationale: Preact gives React-compatible API with smaller bundle size, matching the project's simplicity goal.
- Alternatives: Vanilla DOM manipulation (lighter but more maintenance), Svelte (nice ergonomics but less ubiquitous in team).

## Decision: Renderer for placement & transforms
- Decision: Use SVG for furniture footprints and transforms (with optional Canvas for heavy raster operations like high-res image downscaling).
- Rationale: SVG makes transforms (translate/rotate/scale) straightforward, keeps vector fidelity, and integrates with DOM for accessibility and testing.
- Alternatives: Canvas (better raw performance for huge scenes) — kept as fallback for image-heavy scenarios.

## Decision: Testing
- Decision: Unit tests via Vitest (fast, Vite-friendly). Integration tests via Playwright/Cypress as needed.
- Rationale: Vitest integrates with TypeScript + Vite and supports fast local runs and CI.

## Decision: Storage
- Decision: LocalStorage for quick persistence; export/import JSON file option for offline backup and share.
- ## Decision: User furniture import
- Decision: Support JSON (preferred manifest) and CSV import formats for user-defined furniture sets. Perform client-side validation against a simple schema (id, name, width_mm, depth_mm, optional imageUrl, optional height_mm).
- Rationale: JSON is expressive and easy to validate; CSV provides interoperability with spreadsheets. Client-side validation avoids server dependencies and keeps the app offline-capable.
- Persistence: Persist imported furniture sets in `localStorage` under the key `userFurnitureSets`. Provide explicit `Export` functionality to download the manifest for backup/share.
- Alternatives considered: Remote upload to a server — rejected for MVP to keep the app local-first and simple.

## Decision: Dimension-driven footprints (rect / round / L)
- Decision: Add an explicit `shape` type per furniture item: `rect` | `round` | `L`.
	- `rect`: footprint is a rectangle derived from `width_mm` × `depth_mm`.
	- `round`: footprint is an ellipse derived from `width_mm` (x-diameter) and `depth_mm` (y-diameter). A circle is represented by `width_mm == depth_mm`.
	- `L`: footprint is derived from a `shapeConfig` object (below).

- Decision (L-shape config): Represent an L-shaped footprint via a `shapeConfig` object, present only when `shape == "L"`:

	```json
	{
		"shape": "L",
		"vertical_leg": { "width": 40, "height": 120 },
		"horizontal_leg": { "width": 100, "height": 40 }
	}
	```

	The L footprint is treated as the union of two rectangles that share a corner; the outer bounds are derived as:
	- `outerWidth = horizontal_leg.width`
	- `outerHeight = vertical_leg.height`

- Rationale: Explicit `shape` keeps the manifest simple for common rectangles and rounds, while `shapeConfig` is only required for L-shaped furniture.
- Alternatives considered: Implicit type via presence/absence of config (ambiguous for round vs rect); polygon point lists (too complex for typical users).

## Performance & Image handling
- Decision: Accept images up to ~20MP; if larger, show a prompt recommending downscale and provide a lightweight downscaling helper (using Canvas) prior to import.

## Outcome
These decisions resolve the main NEEDS CLARIFICATION items: language/tooling, renderer choice, test tooling, and storage model. The plan will proceed with TypeScript + Vite + Preact + SVG renderer.

````
