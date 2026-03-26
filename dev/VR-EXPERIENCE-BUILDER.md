# VR Experience Builder

## Goal

The workspace needs a dedicated `/builder` route for creating and evolving
experiences through small, file-scoped OpenCode edits.

The key constraint is model reliability: small and medium models perform better
when they edit one clearly bounded responsibility at a time instead of trying to
rewrite a whole experience.

## Current Status

### Implemented

- `/builder` route exists and uses the local OpenCode runtime.
- New experiences are scaffolded from the builder-oriented template.
- The template is now TSL-first and includes a checkerboard ground shader path.
- The template can be previewed directly through a dedicated template preview
  entry without scaffolding a temporary experience first.
- The template is split into focused builder modules:
  - `index.ts`
  - `manifest.ts`
  - `state.ts`
  - `parameters.ts`
  - `player.ts`
  - `world.ts`
  - `environment.ts`
  - `settings.ts`
  - `shaders.ts`
- Each template file starts with a responsibility comment and is written to be
  easier for smaller LLMs to edit safely.
- The local scaffold CLI entrypoint has been cleaned up and restored under
  `scripts/create-experience.ts`.
- Legacy playable experiences have been removed from `src/lib/experiences`.

### Next Development Step

The next iteration should focus on turning the builder from a working MVP into a
clean production workflow:

- mark module status more clearly inside the builder UI
- add first-class support for extension modules beyond the current core flow
- tighten prompts and stubs for multi-agent / small-model editing
- remove leftover legacy builder affordances that still mention `scene.ts` and
  `config.ts`
- decide whether the preview runtime should fully migrate to a native TSL /
  node-material renderer path instead of relying on the current fallback bridge

## Why The Old Structure Was Not Enough

The old experience split (`manifest.ts`, `scene.ts`, `settings.ts`,
`player.ts`, optional `shaders.ts`) was a useful baseline, but it left too much
unrelated logic in single files:

- `scene.ts` tends to become an all-purpose file for geometry, chunking,
  atmosphere, lighting, water, post-processing setup, and runtime updates.
- `settings.ts` often becomes a large switchboard that knows every subsystem.
- `manifest.ts` mixes the contract with large parameter catalogs.
- `config.ts` in legacy experiences mixes authored defaults with runtime-facing
  concerns.

This is workable for humans, but not ideal for builder-driven, file-scoped
prompting.

## Builder-Oriented Experience Model

The builder should treat an experience as a set of named capabilities instead of
an arbitrary directory of files.

### Required Core Files

- `index.ts`
- `manifest.ts`
- `state.ts`
- `parameters.ts`
- `player.ts`
- `world.ts`
- `environment.ts`
- `settings.ts`
- `shaders.ts`

### Optional Extension Files

- `postfx.ts`
- `audio.ts`
- `interactions.ts`
- `agents.ts`
- `ui.ts`
- `input.ts`
- `timeline.ts`
- `physics.ts`
- `assets.ts`

### Transitional Notes

The builder metadata still contains some legacy compatibility assumptions for:

- `scene.ts`
- `config.ts`

These are now transition-only affordances in the builder code, not part of the
target architecture.

### Next Development Step

- remove legacy tabs and prompts once the builder code is fully migrated
- make `shaders.ts` a first-class required tab everywhere the builder reasons
  about the template

## File Responsibilities

### `manifest.ts`

Contract only:

- identity
- version
- parameter registration
- default scene/camera/spawn values
- lifecycle wiring

Do not place large runtime logic here.

LLM hint:

- edit this file when the contract, defaults, or lifecycle wiring changes
- do not add world-building, shader code, or large runtime branches here

### `state.ts`

Single source of truth for mutable runtime state shape.

- world objects
- environment objects
- camera/player references
- transient runtime flags

LLM hint:

- update this file when runtime objects are added or removed
- keep it limited to types and state-shape helpers

### `parameters.ts`

Parameter definitions only.

- no scene mutations
- no player mutations
- no side effects

LLM hint:

- add controls here before wiring them in `settings.ts`
- keep parameter order intentional because the builder UI mirrors it

### `player.ts`

Only player-specific logic.

- player setup/config helpers
- input forwarding
- movement/flight tuning

No atmosphere or world generation here.

LLM hint:

- edit this file for flight behavior, smoothing, and input mapping only
- do not place terrain config, fog, or shader code here

### `world.ts`

World construction and world simulation.

- terrain
- chunking
- instancing
- repeated geometry
- collectibles attached to the world

No fog, sky, clouds, or post-processing here.

LLM hint:

- edit this file for chunking, terrain generation, and world-space object logic
- keep top-level orchestration small and move larger jobs into `world/*` helpers

### `environment.ts`

Atmosphere and scene ambience.

- fog
- sun/light positioning
- sky
- clouds
- water

No terrain generation or player logic here.

LLM hint:

- edit this file for sky, atmosphere, and scene ambience only
- keep player movement and terrain streaming out of this module

### `settings.ts`

Parameter routing only.

- map parameter ids to the responsible subsystem
- delegate mutations to the relevant module

Avoid turning this into a large all-knowing switch file again.

LLM hint:

- use this file as a routing layer
- prefer small helper functions over one huge switch body

### Extension Modules

- `shaders.ts`: TSL shader imports, material factories, uniforms
- `postfx.ts`: post-processing pipeline
- `audio.ts`: ambient and reactive audio
- `interactions.ts`: pickups, triggers, scripted responses
- `agents.ts`: autonomous runtime actors
- `ui.ts`: overlays, HUD, debug labels
- `input.ts`: special controls beyond default player input
- `timeline.ts`: sequences, phases, progression
- `physics.ts`: custom simulation and collision helpers
- `assets.ts`: asset loading and caches

### Next Development Step

- define canonical stubs for `postfx.ts`, `audio.ts`, `agents.ts`, and
  `interactions.ts`
- teach the builder to add these modules with stronger file-specific prompts
- document when a feature belongs in `world.ts` versus an extension module

## Scaling Rule For Larger Experiences

When a core or extension file becomes too large, it may own a flat helper
subfolder with the same name.

Examples:

```text
world.ts
world/create-chunks.ts
world/rebuild-buffers.ts
world/generate-terrain.ts

environment.ts
environment/create-sky.ts
environment/update-sun.ts
environment/rebuild-clouds.ts
```

Rules:

- the top-level file remains the stable entry point
- maximum depth is one folder level
- one helper file should do one named job
- helper files should not become new orchestration hubs

### Next Development Step

- add scaffold support for optional helper folders
- define naming conventions for common helpers such as `create-*`, `update-*`,
  and `dispose-*`

## Builder UX Model

### Route

- `/builder`
- `/play/template-preview` for testing the current template directly

### Core Workflow

1. Select an existing experience or create a new one from the local scaffold.
2. Choose a capability tab.
3. Submit a prompt scoped to exactly one file.
4. Review the OpenCode response and changed files.
5. Preview the experience through the existing `/play/[id]` route.
6. Use the dedicated template preview when the goal is to test the scaffold
   itself instead of a generated experience.

### Tabs

The builder should show tabs in a canonical order derived from known capability
files, not from arbitrary filesystem sorting.

### Extensions

The `+` action should add only known extension modules, never arbitrary custom
files in the MVP. This keeps prompting and architectural expectations stable.

### Next Development Step

- show clearer module guidance inside the tab UI
- show whether a tab is required, optional, or missing
- surface stronger file responsibility hints next to the prompt box
- add richer logs for what OpenCode changed in the selected module

## MVP Scope

### Included

- `/builder` route in the workspace shell
- create experience from the local scaffold
- edit one selected module through the existing local OpenCode runtime
- canonical tabs for known modules
- add known extension files as stubs
- result/log panel and preview link

### Implemented In The Current Repo

- `/builder` route is wired into the workspace
- builder-oriented scaffold is active
- template architecture guidance comments are in place
- TSL-first `shaders.ts` is part of the default template
- the template can be tested directly via a reserved preview identifier
- preview still happens through `/play/[id]`

### Deliberately Deferred

- embedded live preview inside the builder
- git history visualization and rollback UI
- automated migration of legacy experiences to the new structure
- agent orchestration across multiple files in one action

### Next Development Step

- improve builder-side visibility for git checkpoints
- define a rollback strategy that stays compatible with the user's
  checkpoint-first workflow
- explore multi-step agent flows without allowing uncontrolled multi-file edits

## Implementation Notes

- Reuse the existing singleton local OpenCode runtime.
- Keep file edits scoped through dedicated OpenCode prompt builders.
- Keep discovery, scaffolding, builder metadata, and OpenCode prompt execution
  in separate modules.
- New experiences should use the builder-oriented scaffold immediately.
- The target architecture is now the builder-oriented scaffold, not the removed
  legacy experiences.
- Keep the template outside the normal experience catalog, but expose a reserved
  preview entry for testing it.

### Next Development Step

- align builder metadata and prompt rules completely with the new template
- improve the template preview affordance inside the builder workflow
- decide whether the play route should migrate from the current renderer to a
  renderer path that uses TSL without fallback

## References

- Three.js Scene Graph: https://threejs.org/manual/en/scenegraph
- Three.js How To Update Things: https://threejs.org/manual/en/how-to-update-things.html
- Three.js Object3D: https://threejs.org/docs/pages/Object3D.html
- Three.js InstancedMesh: https://threejs.org/docs/pages/InstancedMesh.html
- Three.js ShaderMaterial: https://threejs.org/docs/pages/ShaderMaterial.html
- Three.js Shading Language:
  https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language
