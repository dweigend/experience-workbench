# Fresh Start Template

This template is the clean baseline for the builder-oriented experience model.

It exists to make ownership, visibility, and dependencies obvious before more
runtime behavior is added. The main goal is not "many features" but "one
readable file per concern with as few dependencies as possible".

## File Status

Each template file starts with a structured header:

- `Role`: what kind of file it is
- `Audience`: who should edit it
- `Builder`: whether it should be visible in the builder
- `Owns`: what belongs in the file
- `Must not own`: what is explicitly forbidden

Below that, files should keep a small, stable chapter order:

1. `Imports`
2. `Types` when needed
3. `Constants`
4. `Controls` for visible layers
5. `Logic` for local private helpers
6. `Public API`

Use only the chapters the file really needs. Do not add empty sections.

Recommended meanings:

- `visible-layer`
  Normal user-facing creative file
- `kernel`
  Hidden orchestration or shared state file
- `kernel-entry`
  Tiny stable entrypoint only
- `shared-library`
  Reusable generic runtime block outside the template

## Visibility Model

### Visible In Builder

- `terrain.ts`
- `sky.ts`
- `atmosphere.ts`
- `materials.ts`
- `objects.ts`
- `effects.ts`
- `sounds.ts`
- `lights.ts`

These are the primary editing surfaces for users and LLM runs.

### Advanced Only

- `manifest.ts`
- `state.ts`

These files keep the contract and shared state stable. They should not be the
default editing targets in the builder.

### Hidden Shared Runtime

- `src/lib/library/runtime/*`

These files are reusable building blocks. They are not experience-specific
editing surfaces and must stay generic.

## Structural Principles

### 1. One visible file = one user-facing concept

- `terrain.ts` owns world surface and large terrain form
- `sky.ts` owns celestial backdrop
- `atmosphere.ts` owns air medium and weather density
- `lights.ts` owns real light objects
- `materials.ts` owns material selection and assignment
- `objects.ts` owns placed content
- `effects.ts` owns transient/post effects
- `sounds.ts` owns the audio scene

### 2. The library owns reusable building blocks

- generic terrain logic belongs in `src/lib/library`
- generic material graphs belong in `src/lib/library`
- generic placement/runtime helpers belong in `src/lib/library`
- template files only compose those blocks for one experience
- the library must never import from `src/lib/experiences/*`

### 3. No manual central parameter registry

Each visible layer file exports its own named control array:

- `terrainControls`
- `skyControls`
- `atmosphereControls`
- `materialsControls`
- ...

The hidden kernel merges these arrays automatically:

- no extra registry file
- no duplicate control declarations
- no second place for LLMs to forget updating

### 4. Read-many, write-owned

Cross-layer reads are allowed through `TemplateState`.

Cross-layer writes are not allowed.

Examples:

- `sky.ts` may read light data from `templateState.lights`
- `materials.ts` may read material targets from `templateState.terrain`
- `atmosphere.ts` may react to shared scene values

But only the owner writes the owned state.

### 5. Dependencies flow in one direction

Allowed direction:

- `manifest.ts` -> visible layer files
- visible layer files -> `state.ts`
- visible layer files -> `src/lib/library/*`
- visible layer files -> `three`

Disallowed direction:

- visible layer file -> another visible layer file
- visible layer file -> `manifest.ts`
- `src/lib/library/*` -> `src/lib/experiences/*`

Target rule:

```text
manifest -> layer -> library
```

Not:

```text
layer -> layer
library -> template
```

### 6. Shared state stays small and explicit

`state.ts` stores one substate branch per visible layer:

- `templateState.terrain`
- `templateState.sky`
- `templateState.atmosphere`
- `templateState.materials`
- `templateState.objects`
- `templateState.effects`
- `templateState.sounds`
- `templateState.lights`

If a value belongs to one layer, it lives only in that layer branch.
Do not add a broad shared bag when a value has a single owner.

### Minimal config

Keep configuration in exactly three places:

1. `manifest.ts`
   Only public contract defaults such as camera, scene, and spawn.
2. visible layer file constants
   Only local defaults owned by that layer, for example
   `TERRAIN_DEFAULT_HEIGHT` or `LIGHTS_DEFAULT_SUN_INTENSITY`.
3. library runtime constructor arguments
   Only explicit values passed from a visible layer into a reusable runtime
   block.

Do not add:

- a central `config.ts`
- a parallel parameter registry
- a second metadata file for the same ownership

### 7. Clean Code conventions

- one file, one primary responsibility
- one concept, one name
- every exported variable and function should read like its file ownership
- avoid vague names such as `controls`, `config`, `group`, `state` without a
  layer prefix unless the scope is truly local
- prefer small helpers over deep nesting
- prefer explicit reads over implicit side effects
- if logic is reusable across experiences, move it into the shared library

## Naming Conventions

### Exports

Use layer-prefixed exports:

- `terrainControls`
- `createTerrainLayer`
- `updateTerrainLayer`
- `disposeTerrainLayer`

Do the same for every visible layer.

### Constants

Keep constants unique and file-local:

- `TERRAIN_DEFAULT_HEIGHT`
- `SKY_DEFAULT_TINT`
- `LIGHTS_DEFAULT_SUN_INTENSITY`

Do not reuse vague names such as `DEFAULTS`.

### Runtime value ids

All ids must be namespaced by layer:

- `terrain.height`
- `sky.tint`
- `atmosphere.fogFar`
- `materials.groundPatternScale`
- `lights.sunIntensity`

### Shared substate names

Use exactly these names:

- `templateState.terrain`
- `templateState.sky`
- `templateState.atmosphere`
- `templateState.materials`
- `templateState.objects`
- `templateState.effects`
- `templateState.sounds`
- `templateState.lights`

## JSDoc Rules

Use short JSDoc on:

- exported functions
- exported classes
- exported control arrays
- shared helper functions in `state.ts`

Do not write long narrative docs in code. Keep JSDoc short so the files stay
easy to scan in LLM context.

## Adding New Files

Add a new file only when an existing file would otherwise gain a second real
responsibility.

Preferred order:

1. keep the feature in the current file if it still fits one responsibility
2. extract a private helper function inside the same file
3. move generic reusable logic into `src/lib/library`
4. only then add a new template file if a new user-facing concern truly exists

If a new template file is necessary:

1. choose its role first:
   visible layer, kernel, or shared library
2. add the standard file header
3. keep the chapter order:
   `Imports`, optional `Types`, `Constants`, optional `Controls`, optional
   `Logic`, `Public API`
4. use layer-prefixed exports
5. update this `README.md`
6. if it is a visible layer, wire it from `manifest.ts`

Default rule:

- prefer a helper inside an existing file over a new root file
- prefer a library helper over cross-layer coupling

## Why The Structure Looks Like This

This layout intentionally follows the conceptual structure of the official
Three.js docs more than the old template did.

The docs separate major domains such as:

- `Lights`
- `Materials`
- `Objects`
- `Audio`
- `Nodes`

TSL documentation also encourages a material-centric view instead of raw
fragment-vs-vertex thinking. That is why this template keeps material choices
in `materials.ts` instead of exposing implementation-first shader language in
the primary builder surface.

The small, single-topic structure of `learn-three.js-basics` is also used as a
reference: one concept at a time, clearly named, minimal per file, easy to grow.

## Rules Per File

### `terrain.ts`

- no sky
- no fog
- no audio
- no post-processing

### `sky.ts`

- no real light ownership
- no fog ownership
- no material factory ownership

### `atmosphere.ts`

- no light creation
- no terrain topology
- no object placement

### `lights.ts`

- no sky visuals
- no fog logic
- no material logic

### `materials.ts`

- no generic reusable material implementation
- no scene layout
- no object spawning

### `objects.ts`

- no terrain generation
- no light rig ownership
- no base material graph implementation

### `effects.ts`

- no persistent atmosphere ownership
- no object placement ownership
- no base material ownership

### `sounds.ts`

- no visuals
- no scene layout
- no lighting logic

## Non-Goals Of This Template Reset

- no hidden cross-layer shortcuts
- no layer-to-layer imports
- no broad "misc runtime" file
- no special-case registry for controls or parameters

## Refactor Heuristics

When improving this template, prefer the smallest structural improvement that:

- reduces coupling
- reduces duplication
- clarifies ownership
- preserves intended behavior

Good refactors:

- move reusable logic to `src/lib/library`
- rename vague exports to layer-specific exports
- split broad shared state into owner-specific substate branches
- remove direct imports between visible layers

Bad refactors:

- adding abstraction before there is real duplication
- adding a second registry to describe something already owned elsewhere
- introducing hidden side-effect helpers that blur ownership
- broad rewrites when one small boundary fix would solve the problem

## Reference Sources

- Three.js Docs: https://threejs.org/docs/
- Three.js TSL Docs / Wiki: https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language
- Learn Three.js Basics: https://github.com/bobbyroe/learn-three.js-basics
