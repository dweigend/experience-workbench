# Template Refactor Handoff

## Status

The template reset has already happened.

The old template now lives in:

- [template_old](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template_old)

The new fresh-start template now lives in:

- [template](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template)

This document remains useful as the architectural rationale, but the next
session should treat the reset as completed and focus on builder adoption,
library consolidation, and first runtime fill.

## Why This Refactor Comes First

The current template is technically modular, but the module boundaries follow
source files instead of user intent.

That creates three problems:

1. The builder rail is not intuitive.
   Users see `Contract`, `Player`, `Settings`, and `Shaders`, but these labels
   do not match the mental model of "I want to shape the world", "I want to
   tune the look", or "I want to change the sky".
2. The template kernel and user-facing editing surfaces are mixed together.
   Some files are core infrastructure and should be hidden or advanced-only.
3. The new snippet library is not yet reflected in the template structure.
   The system should prefer "use a known building block" over "rewrite this
   subsystem from scratch".
4. Reusable low-level runtime blocks still live outside the library in
   `src/lib/three`.
   That breaks the intended system model. The library should be the single home
   for reusable blocks, including active terrain/player runtime parts.

The remaining next-session work is therefore:

- adopt the new template in the builder
- absorb `src/lib/three` into `src/lib/library`
- start the first real runtime implementation on top of the new layer files

## Confirmed Structural Problems

### `parameters.ts`

- This is a declarative contract for tuneable values.
- It should not be treated as an AI-first editing target.
- The primary UI should be sliders, toggles, and color pickers with save/apply.

### `settings.ts`

- The current name is misleading.
- It is actually a parameter routing layer, not user-facing "settings".
- For users, `parameters` and `settings` feel like duplicate concepts.

### `manifest.ts`

- This is the platform contract and lifecycle wiring.
- It should not be a normal day-to-day editing surface.
- It belongs to the hidden template kernel or an advanced view.

### `player.ts`

- This is template/runtime infrastructure.
- Most users do not want to edit the flight kernel directly.
- It should be hidden by default or moved behind an advanced toggle.

### `world.ts`

- This is where users expect to shape the actual world.
- The current responsibility is still too broad.
- Terrain, layout, props, water, and large scene composition need clearer
  sub-surfaces over time.

### `environment.ts`

- The current file is valid, but the label is weak.
- Users do not naturally distinguish `environment` from `world`.
- "Atmosphere" is the clearer concept: sky, fog, sun, ambience, weather.

### `shaders.ts`

- The term is too implementation-oriented.
- Users do not think in fragment vs vertex vs TSL nodes.
- The user-facing surface should be "Materials" or "Look", not "Shaders".

## Refactor Principles

1. Organize the builder by user tasks, not file names.
2. Separate the hidden template kernel from user-facing creative surfaces.
3. Keep tuning controls non-agentic wherever direct UI controls are enough.
4. Use the snippet library as guided building blocks, not as hidden runtime
   dependency.
5. Keep the template flat enough for humans and LLMs.
6. Prefer renaming and regrouping over inventing more overlapping modules.
7. Keep one shared library root for reusable runtime code and reusable
   reference snippets.

## Target User-Facing Model

### Always Visible

1. `Tune`
   Direct parameter controls. No AI required for the primary workflow.
2. `Terrain`
   Ground shape, terrain profile, chunking, water placement, large world forms.
3. `Atmosphere`
   Sky, fog, light, ambient color, sun, clouds, weather.
4. `Materials`
   Ground look, water look, surface appearance, TSL-backed material choices.

### Optional When Present

1. `Interactions`
2. `Agents`
3. `Audio`
4. `UI`
5. `Timeline`
6. `Physics`

### Hidden Or Advanced

1. `Contract`
   Current `manifest.ts`
2. `State`
   Current `state.ts`
3. `Player`
   Current `player.ts`
4. `Kernel`
   Internal routing/wiring files

The builder should not expose these advanced files in the primary rail by
default.

## Resulting Internal Template Model

The internal structure can stay moderately flat, but the names need to map to
clear responsibilities.

### Current Core Files

- `manifest.ts`
  Hidden contract/kernel file.
- `state.ts`
  Hidden runtime state file.
- `terrain.ts`
  Primary visible world-editing surface.
- `sky.ts`
  Primary visible celestial/backdrop surface.
- `atmosphere.ts`
  Primary visible ambience surface.
- `materials.ts`
  Primary visible material surface.
- `objects.ts`
  Primary visible object/placement surface.
- `effects.ts`
  Primary visible effects surface.
- `sounds.ts`
  Primary visible audio surface.
- `lights.ts`
  Primary visible light-rig surface.

### Growth Pattern

If one visible surface grows too large, split it into a same-name helper folder:

- `terrain/*`
- `atmosphere/*`
- `materials/*`

Do not create deep nested trees inside one experience.

## Builder Mapping After Refactor

### Visible Surface -> Backing Files

- `Tune`
  - `parameters.ts`
  - `parameters.runtime.ts`
- `Terrain`
  - `terrain.ts`
  - optional `terrain/*`
- `Atmosphere`
  - `atmosphere.ts`
  - optional `atmosphere/*`
- `Materials`
  - `materials.ts`
  - optional `materials/*`

### Hidden Surface -> Backing Files

- `Contract`
  - `manifest.ts`
- `State`
  - `state.ts`
- `Player`
  - `player.ts`

The builder rail should be driven by these surfaces, not by every file in the
template root.

## Library Integration Model

The library should become the single home for reusable building blocks. That
includes the current `src/lib/three` runtime pieces.

### Principle

The user asks for intent:

- "make a lake"
- "give the ground a checker pattern"
- "add foggy sunset light"

The system should route that request toward:

- the correct visible surface
- the correct edit file
- the relevant snippet references
- the relevant reusable runtime blocks in the library

### Required Structural Change

`src/lib/three` should be absorbed into `src/lib/library`.

Recommended direction:

- `src/lib/library/runtime/player/*`
- `src/lib/library/runtime/terrain/*`
- `src/lib/library/snippets/*`

The exact naming can still be tuned, but the architectural rule should be:

- no separate reusable runtime root outside `src/lib/library`
- runtime-ready blocks and reference snippets live under one shared library
- the template imports reusable code from the library instead of from
  `src/lib/three`

### Minimal Mapping For The Next Refactor

- `Terrain`
  - `src/lib/library/world/*`
  - `src/lib/library/runtime/terrain/*`
- `Atmosphere`
  - `src/lib/library/environment/*`
- `Materials`
  - `src/lib/library/shaders/*`
- `Player` advanced only
  - `src/lib/library/player/*`
  - `src/lib/library/runtime/player/*`

### Required Follow-Up Infrastructure

Build one automatic library manifest generator that scans `src/lib/library` and
produces compact reference summaries:

- snippet path
- snippet title
- short responsibility
- first lines / header block
- runtime block path
- runtime block responsibility

Do not build a hand-maintained registry per folder.

## What Should Change In The Builder UX

### 1. Replace File-Centric Labels

Current labels:

- Contract
- Parameters
- Player
- World
- Environment
- Settings
- Shaders

Target labels:

- Tune
- Terrain
- Atmosphere
- Materials
- optional systems
- advanced toggle for kernel files

### 2. Treat Tune As A Direct Manipulation Surface

`Tune` should primarily be:

- sliders
- toggles
- color pickers
- reset/apply/save actions

AI can remain secondary here, not primary.

### 3. Restrict AI To Creative Surfaces

Primary AI editing surfaces:

- Terrain
- Atmosphere
- Materials
- optional systems

Advanced-only AI surfaces:

- Contract
- Player
- State

## Concrete Remaining Tasks For The Next Session

1. Update `src/lib/experiences/builder.ts` to the new visible layer files.
2. Hide `manifest.ts` and `state.ts` from the default builder rail.
3. Decide the first controls strategy per visible layer file.
4. Move `src/lib/three/*` into `src/lib/library/*` and update imports.
5. Define which library folders belong to which visible surface.
6. Implement the first real runtime slices for terrain, sky, lights, and materials.
7. Keep the remaining layer files as structured placeholders where needed.
8. Re-verify scaffold assumptions and builder loading behavior.

## Non-Goals For That Session

- no full OpenCode async pipeline redesign
- no model profile system
- no broad snippet execution/import automation
- no large runtime feature expansion

The goal is information architecture first.

## Acceptance Criteria

The refactor is successful when all of the following are true:

1. A new user can understand the visible builder sections without reading code.
2. The visible builder surfaces match the new template layer files.
3. Hidden kernel files remain available, but do not dominate the main workflow.
4. `src/lib/three` no longer exists as a separate reusable-code root.
5. The template naming aligns with the library concept.
6. Preview and checks still pass after builder adoption and library migration.

## Files To Read First In The Next Session

- [builder.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.ts)
- [template README](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/README.md)
- [template manifest](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/manifest.ts)
- [template terrain](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/terrain.ts)
- [template sky](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/sky.ts)
- [template atmosphere](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/atmosphere.ts)
- [template materials](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/materials.ts)
- [template objects](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/objects.ts)
- [template effects](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/effects.ts)
- [template sounds](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/sounds.ts)
- [template lights](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/lights.ts)
- [library README](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/README.md)
