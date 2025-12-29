# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement a desktop-first static SPA composed of three editor screens (Upload & Scale, Layout & Furniture Import, Export). The app lets a single user import a floor-plan image, set an accurate scale (pixel-accurate via zoomed reference points), import furniture catalogs (JSON/CSV), place and manipulate scaled furniture footprints, and export a visual snapshot plus placement metadata. The app uses TypeScript + Vite + Preact, renders furniture footprints in 2D (SVG), persists layouts and user furniture locally, and provides export (PNG/PDF) and integration tests.

## Technical Context

<!-- Technical Context note -->
Technical Context entries are provided below (Language/Version, Primary Dependencies, Storage, Testing, Target Platform, etc.). Keep this section up-to-date when design choices change; no additional ACTION is required here for the current plan.

**Language/Version**: TypeScript 5.x (compile to ES2022) — chosen for safer typing and maintainability
**Primary Dependencies**: Vite (dev tooling), React (minimal UI) OR Preact (lightweight) — Preact preferred for minimal bundle
**Storage**: Local (localStorage + optional file export/import for layouts); no server DB required for MVP
**Testing**: Vitest for unit tests; Playwright or Cypress optional for integration/E2E (integration tests required)
**Target Platform**: Modern desktop browsers (Chromium-based, Firefox); mobile considered later
**Mobile Support**: Not required for MVP — the app is desktop-first and does not need full mobile optimization for initial release.
**Project Type**: Single-page static web application (frontend-only)
**Performance Goals**: Interactive transforms at ~60fps for typical scenes; support images up to ~20MP with graceful downscale recommendations
**Constraints**: Offline-capable UI, minimal dependencies, bundle size kept small (<500KB gzipped target), follow constitution principles
**Scale/Scope**: Single-user local app; MVP scoped to import→scale→place→rotate→export flow with a small furniture library (~50 items)

**Import Formats & Validation**: Support JSON (preferred manifest format) and CSV import for user furniture sets. Validation performed client-side against a documented JSON schema (minimum fields: `id`, `name`, `width_mm`, `depth_mm`; optional `height_mm`, `imageUrl`, `metadata`). Invalid records are rejected with a clear, human-readable error report and no partial imports.
**Persistence Key**: User furniture sets persisted in `localStorage` under `userFurnitureSets` and available for re-use across sessions; support explicit `Export/Import` of manifest files for backup/share.
**Renderer Notes**: SVG renderer will accept furniture items from both bundled and user-imported manifests; height retained as metadata only.

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Result: PASS — No constitution violations found.

Justification:
- Simplicity & Minimalism: The feature is implemented as a single static frontend SPA with minimal dependencies (Vite + Preact), keeping bundle size and complexity low.
- SOLID Design: TypeScript typing and modular structure (models/services/components) support small, single-purpose modules.
- Test-First & Automated Tests: Plan mandates unit tests (Vitest) and integration tests for primary flows; CI gates will enforce test and lint passes.
- Code Review & Quality Gates: No external services or infra changes introduced; PRs will follow existing CI gates defined in the constitution.

No gates require exceptions or further justification.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

The project is a frontend-only static single-page application. Implement as a single `frontend/` project; there is no backend required for the MVP.

**Structure Decision**: Implement as a single frontend project in `frontend/`.

Selected structure (concrete):

```text
frontend/
├── package.json
├── vite.config.ts
├── public/                 # static assets (icons, sample floorplans); include furniture import templates
├── src/
│   ├── app/                # app entry, routing, top-level state
│   ├── components/         # UI components (Canvas/SVG editor, controls)
│   │   ├── screens/         # ScreenA (Upload & Scale), ScreenB (Layout & Import), ScreenC (Export)
│   │   └── sidepanel/       # library list, drag-and-drop helpers
│   ├── models/             # TypeScript interfaces and data transformations
│   │   └── userFurniture/  # types and loaders for user furniture manifests
│   ├── services/           # storage, import/export, scale math
│   ├── services/imports/   # import/validation helpers for JSON/CSV furniture manifests
│   └── assets/             # bundled images/icons
├── tests/
│   ├── unit/               # Vitest unit tests
│   └── integration/        # Playwright/Cypress integration tests
└── README.md

# Notes:
- Build scripts and lint/test commands live in `frontend/package.json` and are exposed via top-level npm scripts where appropriate.
- Public templates: include `public/furniture-template.json` and `public/furniture-template.csv` as examples for users to author custom manifests.
```

## Complexity Tracking

No constitution violations were identified during the design choices above. No complexity tracking entries required.
