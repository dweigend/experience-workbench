# Builder Workspace

## Status Note

This document describes the current builder MVP boundary.

It remains useful as a reference for the existing system, but the next refactor
is expected to replace the flat module rail with a folder-first authoring tree
and to move the preview runtime onto a WebGPU-only path.

This document is the current reference for the builder workspace, preview boundary, and the MVP OpenCode edit flow.

## Scope

- builder navigation and module grouping
- shell-safe experience metadata vs executable preview runtime
- current OpenCode edit path for builder file edits

## Builder Model

The builder is capability-oriented, not a filesystem browser.

Visible modules:

- `terrain`
- `sky`
- `atmosphere`
- `materials`
- `objects`
- `effects`
- `sounds`
- `lights`

Advanced modules:

- `manifest`
- `state`

Rail grouping is defined in `src/lib/experiences/builder.ts`:

- `primary`: terrain, sky, atmosphere, materials, lights
- `secondary`: objects, effects, sounds
- `advanced`: manifest, state

The default target for a new scaffold remains `terrain`.

## Metadata And Preview Boundary

The app shell must not depend on executable experience imports.

Current responsibilities:

- `src/lib/experiences/catalog.ts`
  Owns shell-safe metadata used by landing page, routing, and builder selection.
- `src/lib/experiences/discovery.server.ts`
  Discovers experience directories and files from disk.
- `src/lib/experiences/runtime.ts`
  Owns lazy runtime imports and preview error normalization.
- `src/routes/play/[id]/+page.ts`
  Loads only safe route data and rejects unknown runtime ids.
- `src/routes/play/[id]/+page.svelte`
  Imports, sets up, runs, and error-wraps the preview runtime.

Result:

- broken experience code should fail inside the preview surface
- shell routes should stay renderable as long as metadata and directory discovery still work

## OpenCode Builder Flow

The current builder edit flow is intentionally small and synchronous.

Relevant modules:

- `src/lib/opencode/builder-v1-run.server.ts`
- `src/lib/opencode/edit-experience-file-with-opencode.server.ts`
- `src/lib/opencode/run-opencode-prompt.server.ts`
- `src/lib/opencode/builder-v1-validation.server.ts`

Current sequence:

1. The builder selects one module from the rail.
2. The server reads exactly that file plus small module-specific guidance.
3. OpenCode receives a strict single-file edit prompt.
4. Validation runs after the edit.
5. Failed edits are rolled back before the run record is persisted.

This is the active MVP. Do not reintroduce broader multi-file editing, async builder sessions, or speculative prompt pipelines without a concrete need.

## Guardrails

- keep route files thin
- keep shell pages on shell-safe metadata only
- keep OpenCode orchestration in `src/lib/opencode/*.server.ts`
- keep builder edits scoped to one selected file unless the product intentionally expands that contract
- prefer updating these two docs over adding session handoff files to `dev/`
