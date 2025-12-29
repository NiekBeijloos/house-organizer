
# Parallel Execution Examples — Import Floorplan & Furniture

Phases are SEQUENTIAL. Parallel work is allowed only within a phase (different files/components) or across independent tasks that do not depend on unfinished phases. Do not run Phase 4 (US2) implementation before Phase 3 (US1) exposes the required service interfaces.


Screen A — Upload & Calibrate Scale (P1)
- Parallel tasks (within Screen A): `T009` (uploader UI), `T010` (viewer/pan-zoom), `T011` (scale math service)
- Example: Dev A implements `frontend/src/components/screens/ScreenA_FloorplanUploader.tsx` while Dev B implements `frontend/src/components/screens/ScreenA_FloorplanCanvas.tsx`; Dev C writes `frontend/src/services/scale.ts` and unit tests. These can proceed concurrently because they target different files and are confined to Screen A.

Screen B — Layout & Furniture Import (P1)
- Sequencing constraint: begin Screen B implementation only after Screen A completes and exposes the `scale` and storage service interfaces.
- Parallel tasks (within Screen B): `T014` (side-panel/library UI), `T015` (placement service), `T016` (placement UI)
- Example: Once Screen A is finished, split work: one engineer implements `frontend/src/components/sidepanel/FurnitureLibrary.tsx`, another implements `frontend/src/services/placement.ts`, a third implements `frontend/src/components/screens/ScreenB_PlacementTool.tsx`.


US3 — Manipulate Furniture (P2)
- Parallel tasks (within Phase 5): `T019` (PlacedItem component), `T020` (transform/rotation service)
- Example: Implement transform math and tests (`T020`, `T021`) in parallel with the UI wiring (`T019`) after placement APIs are available.

Screen C — Export & Snapshot (P3)
- Parallel tasks (within Phase 6): `T023` (export service) and `T024` (integration test) can be developed together once prior phases are complete. Export must include placement metadata JSON alongside PNG/PDF snapshot.

Foundational & Setup
- Many Phase1/Phase2 tasks are `[P]` and can be executed in parallel (different files): scaffold (`T001`), package init (`T002`), lint/format config (`T003`), core models/services (`T004`-`T008`). However, Phase 2 must complete before any user-story phase begins.

Runner example (run unit tests for all stories in parallel where safe):

pnpm --filter frontend test -- --runInBand=false
