# VR Experience Builder

## Goal

The workspace needs a dedicated `/builder` route for creating and evolving
experiences through small, file-scoped OpenCode edits.

The key constraint is model reliability: small and medium models perform better
when they edit one clearly bounded responsibility at a time instead of trying to
rewrite a whole experience.

## Why The Current Structure Is Not Enough

The current experience split (`manifest.ts`, `scene.ts`, `settings.ts`,
`player.ts`, optional `shaders.ts`) is a useful baseline, but it still leaves
too much unrelated logic in single files:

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

### Optional Extension Files

- `shaders.ts`
- `postfx.ts`
- `audio.ts`
- `interactions.ts`
- `agents.ts`
- `ui.ts`
- `input.ts`
- `timeline.ts`
- `physics.ts`
- `assets.ts`

### Legacy Compatibility

Existing experiences still use legacy files such as:

- `scene.ts`
- `config.ts`

The builder MVP should support editing those files, but new experiences should
be scaffolded with the builder-oriented core structure.

## File Responsibilities

### `manifest.ts`

Contract only:

- identity
- version
- parameter registration
- default scene/camera/spawn values
- lifecycle wiring

Do not place large runtime logic here.

### `state.ts`

Single source of truth for mutable runtime state shape.

- world objects
- environment objects
- camera/player references
- transient runtime flags

### `parameters.ts`

Parameter definitions only.

- no scene mutations
- no player mutations
- no side effects

### `player.ts`

Only player-specific logic.

- player setup/config helpers
- input forwarding
- movement/flight tuning

No atmosphere or world generation here.

### `world.ts`

World construction and world simulation.

- terrain
- chunking
- instancing
- repeated geometry
- collectibles attached to the world

No fog, sky, clouds, or post-processing here.

### `environment.ts`

Atmosphere and scene ambience.

- fog
- sun/light positioning
- sky
- clouds
- water

No terrain generation or player logic here.

### `settings.ts`

Parameter routing only.

- map parameter ids to the responsible subsystem
- delegate mutations to the relevant module

Avoid turning this into a large all-knowing switch file again.

### Extension Modules

- `shaders.ts`: shader imports, material factories, uniforms
- `postfx.ts`: post-processing pipeline
- `audio.ts`: ambient and reactive audio
- `interactions.ts`: pickups, triggers, scripted responses
- `agents.ts`: autonomous runtime actors
- `ui.ts`: overlays, HUD, debug labels
- `input.ts`: special controls beyond default player input
- `timeline.ts`: sequences, phases, progression
- `physics.ts`: custom simulation and collision helpers
- `assets.ts`: asset loading and caches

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

## Builder UX Model

### Route

- `/builder`

### Core Workflow

1. Select an existing experience or create a new one from the local scaffold.
2. Choose a capability tab.
3. Submit a prompt scoped to exactly one file.
4. Review the OpenCode response and changed files.
5. Preview the experience through the existing `/play/[id]` route.

### Tabs

The builder should show tabs in a canonical order derived from known capability
files, not from arbitrary filesystem sorting.

### Extensions

The `+` action should add only known extension modules, never arbitrary custom
files in the MVP. This keeps prompting and architectural expectations stable.

## MVP Scope

### Included

- `/builder` route in the workspace shell
- create experience from the local scaffold
- edit one selected module through the existing local OpenCode runtime
- legacy support for `scene.ts` and `config.ts`
- canonical tabs for known modules
- add known extension files as stubs
- result/log panel and preview link

### Deliberately Deferred

- embedded live preview inside the builder
- git history visualization and rollback UI
- automated migration of legacy experiences to the new structure
- agent orchestration across multiple files in one action

## Implementation Notes

- Reuse the existing singleton local OpenCode runtime.
- Keep file edits scoped through dedicated OpenCode prompt builders.
- Keep discovery, scaffolding, builder metadata, and OpenCode prompt execution
  in separate modules.
- New experiences should use the builder-oriented scaffold immediately.
- Existing experiences remain playable and editable during the transition.

## References

- Three.js Scene Graph: https://threejs.org/manual/en/scenegraph
- Three.js How To Update Things: https://threejs.org/manual/en/how-to-update-things.html
- Three.js Object3D: https://threejs.org/docs/pages/Object3D.html
- Three.js InstancedMesh: https://threejs.org/docs/pages/InstancedMesh.html
- Three.js ShaderMaterial: https://threejs.org/docs/pages/ShaderMaterial.html
