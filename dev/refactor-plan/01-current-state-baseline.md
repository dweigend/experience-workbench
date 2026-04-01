# Current State Baseline

## Purpose

This document captures the current repo state that the refactor starts from.
It is not a target spec. It exists so every sub-agent starts from the same factual baseline.

## Current Architecture Summary

The current system is split into three strong areas:

- experience lifecycle
- OpenCode integration
- UI entry points

That split is already healthy, but the internal authoring model is still built around flat files and builder modules.

## Experiences Layer

Current source of truth:

- `src/lib/experiences/catalog.ts`
  Canonical shell-safe ordering and metadata
- `src/lib/experiences/discovery.server.ts`
  Disk-backed directory and file discovery
- `src/lib/experiences/scaffold.server.ts`
  Template copy flow and catalog registration
- `src/lib/experiences/source.server.ts`
  File read/write helpers for builder edits
- `src/lib/experiences/runtime.ts`
  Preview-only lazy import boundary
- `src/lib/experiences/builder.ts`
  Current builder module metadata

Current experience structure:

- one experience folder per project
- mostly flat file layout
- builder-visible files include:
  - `terrain.ts`
  - `sky.ts`
  - `atmosphere.ts`
  - `materials.ts`
  - `objects.ts`
  - `effects.ts`
  - `sounds.ts`
  - `lights.ts`
- advanced files include:
  - `manifest.ts`
  - `state.ts`
- entry file is `index.ts`

What is good today:

- real folders on disk already exist and are editable
- shell-safe metadata and runtime imports are cleanly separated
- scaffold, discovery, and runtime loading are already distinct concerns

What is limiting:

- the authoring model is flat and module-centric
- folder semantics do not yet express a meaningful node tree
- builder ownership still maps to named files, not semantic authoring nodes

## Template Baseline

Current template path:

- `src/lib/experiences/template`

Current template philosophy:

- one visible file per concern
- explicit ownership rules
- manifest orchestrates layer lifecycle
- state branches are layer-based
- shared reusable logic belongs in `src/lib/library/*`

What is reusable:

- strong ownership writing style
- explicit file responsibilities
- stable separation between reusable library code and experience-specific composition

What must evolve:

- flat file layout must become tree-based
- file/folder structure must become the semantic authoring truth
- deletion and optional structure must be represented physically in the filesystem

## OpenCode Layer

Current source files:

- `src/lib/opencode/local-instance.server.ts`
  Local singleton runtime
- `src/lib/opencode/run-opencode-prompt.server.ts`
  Session creation, prompting, diff collection, usage recording
- `src/lib/opencode/openrouter-auth.server.ts`
  Provider auth sync
- `src/lib/opencode/opencode-runtime-config.server.ts`
  Runtime config builder
- `src/lib/opencode/builder-v1-run.server.ts`
  Current builder edit orchestration
- `src/lib/opencode/builder-v1-validation.server.ts`
  Post-edit validation
- `src/lib/opencode/builder-intent-planner.ts`
  Current planner lab logic

What is already strong:

- singleton local runtime per app process
- server-side provider auth reuse
- fresh-session prompt flow
- diff and revert support
- scoped file editing

What is still transitional:

- builder workflow state still uses app-native concepts
- validation is still partly outside OpenCode-native task/session flow
- settings, builder, and file-edit experiences are split into separate surfaces
- project-local skills and stricter OpenCode project policy are not yet formalized

## UI And Route Layer

Current route entry points:

- `/`
  Catalog
- `/builder`
  Current module-first builder workspace
- `/builder/lab`
  Planner experiment surface
- `/opencode`
  Settings workspace
- `/opencode/experience`
  Prompt-driven file editor
- `/play/[id]`
  Preview runtime

Current shared shell:

- `src/lib/components/workspace-shell.svelte`
- `src/lib/components/app-sidebar.svelte`
- `src/lib/navigation/workspace.ts`

Current builder layout:

- left capability rail
- center agent panel with controls/code tabs
- right preview pane

Current OpenCode surfaces:

- settings dashboard with tabs
- separate file editor page

What is reusable:

- sidebar shell and inset layout
- preview frame concept
- design token system in `src/app.css`
- code editor wrapper

What is limiting:

- the builder assumes the target module is already known
- builder and OpenCode surfaces are split too early
- settings IA is still unstable
- the route model reflects the old architecture, not the intended authoring workspace

## Issues And Pressure Points

Current GitHub pressure points:

- builder clutter and weak action feedback
- builder auto-open behavior
- settings IA and tab reliability
- runtime validation gap
- intent-to-module planning
- bounded multi-file planning

Interpretation:

- the repo is already signaling that the current builder shape is too narrow
- the correct move is not a larger builder rail, but a new authoring model

## Reuse vs Replacement

Keep and adapt:

- experience lifecycle separation
- preview isolation boundary
- local OpenCode runtime pattern
- design system tokens and workspace shell
- reusable preview and code-editor surfaces where they fit

Replace or heavily reshape:

- flat module-first builder navigation
- builder-v1 as the conceptual center of the product
- route split between builder, settings, and file editor
- app-native workflow abstractions that should become OpenCode projections

## Baseline Conclusions

The current repo should be treated as:

- structurally promising
- conceptually transitional
- rich in reusable foundations
- not suitable as the final target architecture

The refactor should preserve the good boundaries, not the current center of gravity.
