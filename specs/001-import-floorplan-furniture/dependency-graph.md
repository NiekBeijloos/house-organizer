# Dependency Graph — Import Floorplan & Furniture

Legend: Phase1 = Setup, Phase2 = Foundational, US1 = Import Floor Plan, US2 = Import & Place Furniture, US3 = Manipulate Furniture, US4 = Export

Phase dependencies (strict sequential order):

Phase1 (Setup)
  → Phase2 (Foundational)
    → Phase3 / US1 (Import Floor Plan)
      → Phase4 / US2 (Import & Place Furniture)
        → Phase5 / US3 (Manipulate Furniture)
          → Phase6 / US4 (Export & Snapshot)
            → Final: Polish & Cross-Cutting

Notes:
- Phases are intentionally sequential to enforce a clear integration contract between service layers and UIs. Complete Phase2 before starting Phase3; complete Phase3 before Phase4, and so on.
- US2 (Phase4) relies on service-level outputs from US1 (for example the `scale` service and persisted floorplan state) but should not reuse UI components from US1. This separation keeps UI concerns decoupled while ensuring coherent integration.
- US3 and US4 remain downstream and require the completed outputs of earlier phases.

Simple ASCII graph:

Phase1 -> Phase2 -> US1 -> US2 -> US3 -> US4 -> Polish
