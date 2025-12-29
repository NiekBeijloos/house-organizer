# [PROJECT_NAME] Constitution
<!-- Example: Spec Constitution, TaskFlow Constitution, etc. -->

## Core Principles

### [PRINCIPLE_1_NAME]
<!-- Example: I. Library-First -->
[PRINCIPLE_1_DESCRIPTION]
<!-- Example: Every feature starts as a standalone library; Libraries must be self-contained, independently testable, documented; Clear purpose required - no organizational-only libraries -->

### [PRINCIPLE_2_NAME]
<!-- Example: II. CLI Interface -->
[PRINCIPLE_2_DESCRIPTION]
<!-- Example: Every library exposes functionality via CLI; Text in/out protocol: stdin/args → stdout, errors → stderr; Support JSON + human-readable formats -->

### [PRINCIPLE_3_NAME]
<!-- Example: III. Test-First (NON-NEGOTIABLE) -->
[PRINCIPLE_3_DESCRIPTION]
<!-- Example: TDD mandatory: Tests written → User approved → Tests fail → Then implement; Red-Green-Refactor cycle strictly enforced -->

### [PRINCIPLE_4_NAME]
<!-- Example: IV. Integration Testing -->
[PRINCIPLE_4_DESCRIPTION]
<!-- Example: Focus areas requiring integration tests: New library contract tests, Contract changes, Inter-service communication, Shared schemas -->

### [PRINCIPLE_5_NAME]
<!-- Example: V. Observability, VI. Versioning & Breaking Changes, VII. Simplicity -->
[PRINCIPLE_5_DESCRIPTION]
<!-- Example: Text I/O ensures debuggability; Structured logging required; Or: MAJOR.MINOR.BUILD format; Or: Start simple, YAGNI principles -->

## [SECTION_2_NAME]
<!-- Example: Additional Constraints, Security Requirements, Performance Standards, etc. -->

[SECTION_2_CONTENT]
<!-- Example: Technology stack requirements, compliance standards, deployment policies, etc. -->

## [SECTION_3_NAME]
<!-- Example: Development Workflow, Review Process, Quality Gates, etc. -->

[SECTION_3_CONTENT]
<!-- Example: Code review requirements, testing gates, deployment approval process, etc. -->

## Governance
<!-- Example: Constitution supersedes all other practices; Amendments require documentation, approval, migration plan -->

<!--
Sync Impact Report

- Version change: template -> 1.0.1
- Modified principles: [PLACEHOLDERS FILLED] -> (Simplicity & Minimalism, SOLID Design, Test-First & Automated Tests, Code Review & Quality Gates, Simple Build/Test Pipeline)
- Added sections: Additional Constraints, Development Workflow
- Removed sections: none
- Templates reviewed: .specify/templates/plan-template.md ✅ updated
	.specify/templates/spec-template.md ✅ updated
	.specify/templates/tasks-template.md ✅ updated
	<!--
	Sync Impact Report

	- Version change: 1.0.1 -> 1.1.0
	- Bump rationale: MINOR — added material guidance (single-responsibility tests) and
		repository practice (.gitignore usage) which expand governance requirements.
	- Modified principles:
		- "III. Test-First & Automated Tests": clarified single-responsibility requirement
			(each automated test MUST verify one behavior only).
		- "Development Workflow": added mandatory `.gitignore` guidance.
	- Added sections: none
	- Removed sections: none
	- Templates reviewed: 
		- .specify/templates/plan-template.md ⚠ pending (Constitution Check references)
		- .specify/templates/spec-template.md ⚠ pending (Testing language / independent tests)
		- .specify/templates/tasks-template.md ⚠ pending (Test guidance / tasks organization)
		- .specify/templates/checklist-template.md ⚠ pending
		- .specify/templates/agent-file-template.md ⚠ pending
	- Follow-up TODOs:
		- RATIFICATION_DATE: TODO(RATIFICATION_DATE) — original adoption date unknown
		- Update templates flagged above to explicitly reference the new test and .gitignore rules
	-->

# house-organizer Constitution

## Core Principles

### I. Simplicity & Minimalism
The project MUST remain a small, static web application focused on delivering core value.
Complexity is explicitly discouraged: features that are not directly valuable to the single user
MUST NOT be implemented (YAGNI). Design decisions MUST favor minimal dependencies and
clear, easy-to-audit code paths.

### II. SOLID Design
Code MUST follow SOLID principles so each module is small, single-purpose, and independently testable. Dependencies between modules MUST be explicit and inverted where helpful to keep high-level modules decoupled from low-level details. This makes the codebase easier to test, review, and evolve.

### III. Test-First & Automated Tests (NON-NEGOTIABLE)
All non-trivial behavior MUST have automated tests. Tests SHOULD be written before or alongside implementation (TDD encouraged). Unit tests MUST cover core logic; integration tests MUST cover critical user journeys. Every change merged to `main` MUST pass the test suite in CI.

Additionally, at the test level each automated test MUST follow single-responsibility: a test MUST assert one observable behavior only. Tests that verify multiple unrelated behaviors MUST be split into separate tests. This makes failures actionable, reduces brittle tests, and keeps test code maintainable.

Test naming and organization MUST make the single-responsibility intent clear (e.g.,
`describe`/`context` scopes and succinct `it`/`test` names that describe the exact behavior).

### IV. Code Review & Quality Gates
All changes MUST be submitted as pull requests and pass an approval from at least one reviewer
before merging. Pull requests MUST include links to the relevant tests and a short summary of
the change and rationale. Linting, automated static code analysis (e.g., ESLint, SonarQube,
or equivalent), and automatic formatting (e.g., Prettier or equivalent) MUST run in CI and pass
prior to merge. Findings from static analysis MUST be addressed or documented with a mitigation
plan before approval.

### V. Simple Build, Test & CI Pipeline
The project MUST provide a minimal, well-documented build and test pipeline that any contributor
can run locally and in CI. The pipeline MUST at minimum: install dependencies, run the linter,
run automated static analysis and formatting checks, execute the unit test suite, and build the
static assets. CI SHOULD be simple (single workflow) and fail-fast on test, lint, or static-analysis
failures. Releases and versioning MUST follow semantic versioning rules defined in Governance.

## Additional Constraints
The application is a static web project intended for single-user use. Preferred stack and tooling:
- HTML/CSS/JavaScript (vanilla or a minimal framework like Vite/ESBuild + small UI lib)
- Build and script orchestration via npm/pnpm scripts
- Tests via a lightweight framework (e.g., vitest, jest, or equivalent) and a simple test runner configuration
- Accessibility (basic a11y checks) and performance (small bundle size) are required acceptance criteria for releases.

Server-side components are out of scope unless explicitly required; any additional services
MUST be justified and follow the same principles above.

## Development Workflow
- Branching model: `main` is protected; feature work in `feature/*` branches.
- PR requirements: description, tests, changelog note (short), and reviewer assignment.
- CI gates: lint → static-analysis & formatting → tests → build; all must pass before merge.
- Repository hygiene: the repository MUST include a `.gitignore` that excludes build artifacts,
	dependency install folders (e.g., `node_modules`), local editor settings, and any secrets or
	environment configuration files. Contributors MUST NOT commit secrets, credentials, or
	environment-specific files; such items MUST be listed in `.gitignore` or managed via secure
	secret storage outside the repo.
- Local checklist for PRs: run `npm ci`, `npm run lint`, `npm run format`, `npm test`, `npm run build`.
- Release process: tag a release on `main` with semantic version; build artifacts and release
	notes should document any manual steps (if applicable).

## Governance
Amendments to this constitution are tracked via pull request and follow this process:
- Propose: open a PR against .specify/memory/constitution.md describing the change and the
	rationale.
- Review: at least one approving review (can be the owner for single-user projects).
- Ratify: after approval, merge the PR and update the `Last Amended` date.

Versioning policy (semantic versioning applied to governance):
- MAJOR: Backward-incompatible governance changes (removing or redefining principles).
- MINOR: New principle or material expansion of guidance.
- PATCH: Wording clarifications, typos, or non-semantic refinements.

Compliance and reviews:
- All PRs that implement features or change behavior MUST reference the relevant principles
	and evidence compliance (tests, checklist items).
- The constitution MUST be re-evaluated when a proposed change affects more than one principle
	or introduces additional obligations (e.g., external services, data retention).

**Version**: 1.1.0 | **Ratified**: TODO(RATIFICATION_DATE): provide original adoption date | **Last Amended**: 2025-12-29

	```
