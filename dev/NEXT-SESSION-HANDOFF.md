# Next Session Handoff

## Scope

The last completed session did two important things:

1. Builder V1 was proven end-to-end in the browser (`Improve`, `Run`, `Fix`,
   `Rollback`).
2. The old template was archived as `template_old` and replaced by a fresh-start
   template structure.

The next session should not redesign the template again. It should turn the new
template structure into the new builder and library baseline.

## What Is Already Done

- unified workspace shell across `Catalog`, `Builder`, and `/opencode`
- builder workstation layout:
  - capability rail
  - central `Controls` / `Code` panel
  - embedded preview pane
- create/open experience flow in the builder
- CodeMirror-based `Code` tab
- module source load/save/discard flow with revision checks
- preview reload after save
- local singleton OpenCode runtime with provider auth reuse
- minimal sync OpenCode prompt path
- old broad runtime library removed
- old template archived under `src/lib/experiences/template_old`
- new fresh-start template created under `src/lib/experiences/template`
- new snippet library created under `src/lib/library/`
- minimal active terrain/player runtime for existing experiences remains in
  place and browser-verified

## Current Technical State

### Builder

- `Code` is the only production-ready editing path
- `Controls` is still mostly placeholder data
- prompt runs are not yet event-driven
- no explicit `new prompt` vs `follow-up prompt`
- builder capability mapping still reflects the old file model, not the new
  template layers

### OpenCode

- current code uses `session.create()` + `session.prompt()`
- local SDK and official docs confirm `promptAsync()` and global SSE events via
  `event.subscribe()`
- the repo settings model already stores more model/output options than the
  active runner uses

### Runtime / Library

- active runtime is intentionally minimal
- `src/lib/three` still exists and must be absorbed into `src/lib/library`
- the new template is already library-first in structure, but not yet in actual
  imports
- do not reintroduce the old wide utility library into active runtime code

## Immediate Next Session Goal

Adopt the new template as the real working baseline:

1. align the builder rail and source loading with the new template files
2. keep `manifest.ts` and `state.ts` hidden or advanced-only
3. decide how `Controls` should work per visible layer file
4. move `src/lib/three` into `src/lib/library`
5. start the first real runtime implementation on top of the new layer files

The dedicated handoff for this work is:

- [Template Refactor Handoff](/Users/weigend/Documents/GitHub/experience-bench-v3/dev/TEMPLATE-REFACTOR-HANDOFF.md)

## Recommended Order

1. Read [Template Refactor Handoff](/Users/weigend/Documents/GitHub/experience-bench-v3/dev/TEMPLATE-REFACTOR-HANDOFF.md).
2. Read the new template README in
   [template/README.md](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/README.md).
3. Update the visible capability model in
   [builder.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.ts).
4. Decide the first builder-visible layer set:
   - `Terrain`
   - `Sky`
   - `Atmosphere`
   - `Materials`
   - `Objects`
   - `Effects`
   - `Sounds`
   - `Lights`
5. Move `src/lib/three` into `src/lib/library` and update imports.
6. Add the first direct-manipulation controls pass per layer file.
7. Re-verify builder preview, `bun run check`, and `bun run build`.

## Expected First Deliverables

- builder rail aligned with the new template layer files
- hidden advanced/kernel files respected in the UI
- first per-layer controls pass
- `src/lib/three` absorbed into `src/lib/library`
- updated template README, scaffold assumptions, and builder mappings
- explicit library-to-surface mapping

## Architecture Decisions Already Made

### 1. Keep one root repository

No nested Git repositories inside experiences.

### 2. Keep the builder capability-oriented

Do not turn the left rail into a filesystem browser.

### 3. Keep one shared library root

Reusable runtime blocks and reusable reference snippets should live under
`src/lib/library`. Avoid a second reusable-code root like `src/lib/three`.

### 4. Keep the prompt pipeline secondary for one session

The async OpenCode pipeline still matters, but not before the template and
builder information architecture become intuitive and the new template is
actually wired in.

## Files To Look At First

- [builder page server](/Users/weigend/Documents/GitHub/experience-bench-v3/src/routes/builder/+page.server.ts)
- [builder page](/Users/weigend/Documents/GitHub/experience-bench-v3/src/routes/builder/+page.svelte)
- [builder controls tab](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/components/builder/builder-agent-controls-tab.svelte)
- [builder capability model](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.ts)
- [template README](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/README.md)
- [template manifest](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/manifest.ts)
- [template state](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/state.ts)
- [template old archive](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template_old)
- [Template Refactor Handoff](/Users/weigend/Documents/GitHub/experience-bench-v3/dev/TEMPLATE-REFACTOR-HANDOFF.md)

## Guardrails

- preserve the shared sidebar shell
- keep route files thin
- keep OpenCode orchestration in `src/lib/opencode/*.server.ts`
- keep direct controls local to each visible layer file
- do not re-expand the active runtime library before the surface model is clear
