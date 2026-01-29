---
description: "Generated tasks for Import Floorplan & Furniture feature"
---

# Tasks: Import Floorplan & Furniture

**Input**: Design documents from `/specs/001-import-floorplan-furniture/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure. Phases are sequential; complete Phase 1 before starting Phase 2.

 - [X] T001 Create frontend project structure per implementation plan in frontend/
 - [X] T002 Initialize frontend/package.json with TypeScript, Vite and Preact dependencies (`frontend/package.json`)
 - [X] T003 Add linting and formatting configs: `.eslintrc.cjs`, `.prettierrc`, update `frontend/vite.config.ts`
 - [X] T035 Add `.gitignore` with standard web application ignores (node_modules, dist, .env, .pnpm-store, .idea, .vscode, *.log, .DS_Store) at repository root `.gitignore`
 - [X] T036 Run Phase 1 sanity check in `frontend/`: install dependencies and start dev server; confirm app loads without runtime errors (commands: `pnpm install && pnpm dev`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented. Phases are sequential; complete Phase 2 before Phase 3.

 - [X] T004 Create source directories: `frontend/src/app`, `frontend/src/components`, `frontend/src/models`, `frontend/src/services`, `frontend/src/assets`
 - [X] T005 Add core models: `frontend/src/models/floorplan.ts` and `frontend/src/models/furniture.ts` (entities: FloorPlan, FurnitureItem, PlacedItem, Layout, UserFurnitureSet)
 - [X] T006 Implement local storage service `frontend/src/services/storage.ts` (persist `userFurnitureSets`, layouts)
 - [X] T007 Implement import/validation helpers `frontend/src/services/imports/manifest.ts` (JSON and CSV manifest validation)
 - [X] T008 Configure testing: add `frontend/vitest.config.ts` and `frontend/tests/setup.ts`
 - [X] T028 Wire setup artifacts into app entry: update `frontend/src/app/main.tsx` and `frontend/package.json` scripts to expose dev/test workflows
 - [X] T037 Run Phase 2 sanity check in `frontend/`: install dependencies and run unit/integration tests; confirm no failing tests and app starts (`pnpm install && pnpm test && pnpm dev`)

---

## Phase 3: Screen A — Upload & Calibrate Scale (Priority: P1) 🎯 MVP

**Goal**: Allow user to upload a floor-plan image, pan/zoom it (pixel-accurate), and set a real-world scale using two reference points on Screen A.

**Independent Test**: Import a sample image, zoom to a feature, set scale with two reference points and a known distance, and verify calculated scale matches within ±2%.


- [X] T009 [US1] Implement `ScreenA` floorplan upload component in `frontend/src/components/screens/ScreenA_FloorplanUploader.tsx` with a drag and drop pane or click to select
- [X] T010 [US1] Implement image viewer and pan/zoom in `frontend/src/components/screens/ScreenA_FloorplanCanvas.tsx` with visual markers for reference points
- [X] T011 [US1] Implement scale calibration logic in `frontend/src/services/scale.ts` and UI in `frontend/src/components/screens/ScreenA_ScaleCalibration.tsx` with sequential point selection workflow (Point 1 → Point 2, reset to modify)
- [X] T012 [US1] Add unit tests for scale math in `frontend/tests/unit/scale.spec.ts`
- [X] T013 [US1] Add integration test for import + scale flow in `frontend/tests/integration/import_scale.spec.ts`
- [X] T029 [US1] Integrate Screen A components into the main app at `frontend/src/app/main.tsx` (expose `scale` service and floorplan state through service interfaces, coordinate point selection between canvas and calibration UI)
- [X] T038 [US1] Run Screen A sanity check in `frontend/`: start app and run the scale integration test; confirm import+scale flow loads without runtime errors (`pnpm install && pnpm test -- tests/integration/import_scale.spec.ts`)

---

## Phase 4: Screen B — Layout & Furniture Import (Priority: P1)

**Note**: Phase 4 (Screen B) must start only after Screen A completes. Screen B integrates with Screen A service outputs (for example `frontend/src/services/scale.ts` and storage APIs) but provides its own UI screens under `components/screens/` and a side-panel for the furniture library.

**Goal**: On Screen B the user imports furniture catalogs (JSON manifest following the documented schema), reviews them in a side-panel library, and drags items onto the scaled floorplan. Items must scale using the active floor-plan scale and placement must remain precise across zoom levels.

**Independent Test**: Import a JSON catalog with known item dimensions, place a furniture item on the plan, and verify the displayed footprint matches expected size within ±3%.

- [X] T014 [US2] Implement side-panel `FurnitureLibrary` component in `frontend/src/components/sidepanel/FurnitureLibrary.tsx` (display imported furniture sets with name, item count, and delete option; items are draggable from the library onto the floorplan; validate that all furniture items have required fields)
- [X] T015 [US2] Implement placement service logic in `frontend/src/services/placement.ts` (compute px sizes from mm using provided `scale` service API and expose placement APIs)
- [X] T016 [US2] Implement Screen B placement UI in `frontend/src/components/screens/ScreenB_PlacementTool.tsx` (drop targets with drag preview showing dimensions, zoom-aware placement, live coordinates, placed items rendered as semi-transparent overlays with borders, placement statistics counter)
- [X] T052 [US2] Ensure placed items + drag preview scale/translate with floorplan pan/zoom (share the same zoom transform so furniture doesn't stay fixed-size when zooming) in `frontend/src/components/screens/ScreenA_FloorplanCanvas.tsx` and `frontend/src/components/screens/ScreenB_PlacementTool.tsx`
- [X] T017 [US2] Add unit tests for placement math in `frontend/tests/unit/placement.spec.ts`
- [X] T018 [US2] Add integration test for import + place flow in `frontend/tests/integration/import_place.spec.ts` (cover JSON manifest import, drag-drop, footprint size assertion, and template validation with tests/integration/template_validation.spec.ts)
- [X] T030 [US2] Integrate Screen B features into the main app by importing new screen components into `frontend/src/app/main.tsx` and ensure they consume the `scale` and `storage` service interfaces provided by Screen A
- [X] T039 [US2] Run Screen B sanity check in `frontend/`: start app and run placement unit tests; confirm placement UI loads and placement math tests pass (`pnpm install && pnpm test -- tests/unit/placement.spec.ts`)
- [X] T043 [US2] Update furniture schema + import validation to support explicit `shape` types (`rect` | `round` | `L`) and require `shapeConfig` only when `shape: "L"` (`frontend/src/models/furniture.ts`, `frontend/src/services/imports/manifest.ts`)
- [X] T044 [US2] Implement `shape: "L"` footprint rendering from `shapeConfig` (union of `vertical_leg` and `horizontal_leg`) in Screen B (`frontend/src/services/placement.ts`, `frontend/src/components/screens/ScreenB_PlacementTool.tsx`)
- [X] T045 [US2] Add unit tests for `shape: "L"` geometry + `shapeConfig` validation (`frontend/tests/unit/placement.spec.ts`)
- [X] T046 [US2] Add an integration test that imports a `shape: "L"` furniture item with `shapeConfig`, places it, and asserts outer bounds within ±3% (`frontend/tests/integration/import_place.spec.ts`)
- [X] T047 [US2] Implement `shape: "round"` footprint rendering (ellipse using `width_mm`/`depth_mm` as diameters) in Screen B (`frontend/src/services/placement.ts`, `frontend/src/components/screens/ScreenB_PlacementTool.tsx`)
- [X] T048 [US2] Add unit tests for `shape: "round"` geometry + validation (`frontend/tests/unit/placement.spec.ts`)
- [X] T049 [US2] Add an integration test that imports a `shape: "round"` furniture item, places it, and asserts outer bounds within ±3% (`frontend/tests/integration/import_place.spec.ts`)
- [X] T050 [US2] Update furniture template fixtures to match the `shape`/`shapeConfig` schema (`frontend/public/furniture-template.json`, `frontend/public/furniture-l-shape-template.json`)
- [X] T051 [US2] Update template validation integration test for the new schema (`frontend/tests/integration/template_validation.spec.ts`)

---

## Phase 5: User Story 3 - Manipulate Furniture (Priority: P2)

**Goal**: Enable moving, rotating, and nudging placed furniture items to explore layouts.

**Independent Test**: Place an item, select it, drag it to a new location, rotate it 90° via the rotate control, and assert bounding box updates and footprint remains correct.

- [X] T019 [US3] Implement placed item component with selection + drag-to-move handlers (preserve grab point during drag - no jumping; calculate drag offset in image coordinates accounting for zoom/pan) in `frontend/src/components/PlacedItem.tsx`
- [X] T020 [US3] Implement rotation control (rotate icon shown when selected; rotate around center point using `transformOrigin: 'center center'` so furniture spins in place naturally) and transform logic in `frontend/src/services/transform.ts`
- [X] T021 [US3] Add unit tests for rotation & transform math in `frontend/tests/unit/rotation.spec.ts`
- [X] T022 [US3] Add integration test for select + drag-move + rotate in `frontend/tests/integration/move_rotate.spec.ts`

- [X] T031 [US3] Integrate US3 UI and services into `frontend/src/app/main.tsx` and ensure `PlacedItem.tsx` and transform services are wired and consume placement outputs
- [X] T053 [US3] Render placed furniture as interactive components (not static overlays): click to select, drag to move (furniture stays under cursor - no offset jumping), show rotate icon when selected (rotates around center), click floorplan background to deselect (onClick on canvas-drop-zone with target.closest('.placed-item') check, PlacedItem without stopPropagation to allow clicks to bubble), auto-select newly placed items on drop; wire `PlacedItemComponent` into Screen B in `frontend/src/components/screens/ScreenB_PlacementTool.tsx` and update selection/move/rotate state in `frontend/src/app/main.tsx`
- [X] T054 [US3] Extend the move/rotate integration coverage to manipulate an item after placing it on Screen B (select, drag without jumping + rotate around center while zoomed, deselect by clicking canvas background via target.closest check) in `frontend/tests/integration/move_rotate.spec.ts`
- [X] T040 [US3] Run Phase 5 (US3) sanity check in `frontend/`: start app and run rotation/transform unit tests; confirm UI interactions load without runtime errors (`pnpm install && pnpm test -- tests/unit/rotation.spec.ts`)
- [X] T055 [US3] Implement delete furniture functionality: add keyboard shortcuts (Delete/Backspace) and visual delete button when item selected, wire delete handler through main app and ScreenB, add comprehensive integration tests in `frontend/tests/integration/delete_furniture.spec.tsx`

---

## Phase 6: User Story 4 - Export & Snapshot (Priority: P3)

**Goal**: Export a snapshot (PNG/PDF) of the arranged layout preserving scale and annotations.

**Independent Test**: Export a layout and confirm the generated file matches current viewport layout and scale.

- [ ] T023 [US4] Implement export snapshot service in `frontend/src/services/export.ts` and UI `frontend/src/components/ExportButton.tsx`
- [ ] T024 [US4] Add integration test for export snapshot in `frontend/tests/integration/export.spec.ts`

- [ ] T032 [US4] Integrate US4 export UI (`ExportButton.tsx`) and service `frontend/src/services/export.ts` into `frontend/src/app/main.tsx` ensuring it consumes layout and scale interfaces
- [ ] T041 [US4] Run Phase 6 (US4) sanity check in `frontend/`: start app and run export integration test; confirm generated snapshot matches viewport and no runtime errors (`pnpm install && pnpm test -- tests/integration/export.spec.ts`)

---

## Final Phase: Polish & Cross-Cutting Concerns

- [ ] T025 [P] Update `specs/001-import-floorplan-furniture/quickstart.md` with implementation-run instructions and any updated dev steps
- [ ] T026 [P] Add accessibility guidelines for interactive components in `frontend/src/components/README_ACCESSIBILITY.md`
- [ ] T027 [P] Add `scripts` for lint/test/format in `frontend/package.json` and verify `pnpm test`/`pnpm dev` commands

- [ ] T033 Integrate Final Phase polish artifacts into the main app: link `README_ACCESSIBILITY.md` from `frontend/src/components/` and ensure quickstart is referenced from `frontend/README.md`
- [ ] T042 Run Final Phase sanity check in `frontend/`: execute full integration smoke (install, start, run core integration tests) and confirm no runtime failures (`pnpm install && pnpm test && pnpm dev`)

---

## Integration Tasks Summary

- [X] T034 Run a full integration smoke in `frontend` by starting `pnpm dev` and running `pnpm test` to verify all added features load without runtime errors (commands: `pnpm install && pnpm dev`)

---

## Dependencies & Execution Order (STRICT SEQUENTIAL)

- Phase 1 (Setup) must complete before Phase 2 (Foundational).
- Phase 2 (Foundational) must complete before Phase 3 (US1 - Import Floor Plan).
- Phase 3 (US1 - Import Floor Plan) must complete before Phase 4 (US2 - Import & Place Furniture). Phase 4 consumes service-level outputs from Phase 3 (such as the `scale` service API) but does not reuse Phase 3 UI components.
- Phase 4 (US2) must complete before Phase 5 (US3 - Manipulate Furniture).
- Phase 5 (US3) must complete before Phase 6 (US4 - Export & Snapshot).
- Final Phase (Polish & Cross-Cutting) runs after US4.

Notes:
- Phases are sequential to preserve a clear integration contract between service layers and UIs. Within a phase, tasks marked `[P]` are parallelizable across different files or developers.

## Parallel execution examples

- Within-Phase parallelism: tasks marked with `[P]` (for example, `T003`, `T004`, `T005`, `T006`) can run in parallel as they touch different, independent files.
- Cross-Phase constraint: US1 and US2 are sequential; do NOT begin implementation of US2 UI until Phase 3 exposes the necessary service interfaces (for example `frontend/src/services/scale.ts` and `frontend/src/services/storage.ts`).

## Implementation strategy

- MVP first: complete Phase 1 → Phase 2 → Phase 3 (US1) and validate independently.
- After Phase 3 is validated, implement Phase 4 (US2) using the service interfaces provided by Phase 3, then proceed to Phase 5 and Phase 6.

---

Generated from:
- `specs/001-import-floorplan-furniture/plan.md`
- `specs/001-import-floorplan-furniture/spec.md`
- `specs/001-import-floorplan-furniture/data-model.md`
- `specs/001-import-floorplan-furniture/contracts/openapi.yaml`
- `specs/001-import-floorplan-furniture/research.md`
