# Fresh Start Template

This template is a structural reset.

It is intentionally minimal and only establishes:

- file boundaries
- ownership rules
- hidden kernel vs visible designer surfaces
- automatic control-registry direction
- library-first composition rules

The next session should expand behavior on top of this structure instead of
carrying old module shapes forward.

## Visible Designer Surfaces

- `terrain.ts`
- `sky.ts`
- `atmosphere.ts`
- `materials.ts`
- `objects.ts`
- `effects.ts`
- `sounds.ts`
- `lights.ts`

These files are the intended main editing surfaces for designers and LLM runs.

## Hidden Kernel Files

- `manifest.ts`
- `state.ts`

These files exist to keep the experience contract stable and to centralize
shared ownership/state. They should not be primary editing targets in the
builder UI.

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
- the template files only compose those blocks for one experience

`src/lib/three` should be migrated into the library in a later refactor.

### 3. No manual central parameter registry

Each visible layer file exports its own `controls` array.

The hidden kernel merges these arrays automatically:

- no extra registry file
- no duplicate control declarations
- no second place for LLMs to forget updating

### 4. Read-many, write-owned

Cross-layer reads are allowed.
Cross-layer writes are not.

Examples:

- `sky.ts` may read sun direction from `lights.ts`
- `materials.ts` may read target ownership from `terrain.ts` or `objects.ts`
- `atmosphere.ts` may react to lighting state

But only the owner writes the owned state.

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
fragment-vs-vertex thinking. That is why this template uses `materials.ts`
instead of a user-facing `shaders.ts`.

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

## Tasks For The Next Session

1. Move reusable runtime code from `src/lib/three` into `src/lib/library`.
2. Define the exact library split between:
   - runtime-ready blocks
   - LLM snippet references
3. Expand each visible file from no-op shell to first working implementation.
4. Build the first auto-generated controls UI from the per-file `controls`
   exports.
5. Decide which visible files should also get prompt-based editing first.
6. Wire the builder rail to this new template structure.
7. Add the first minimal light rig, sky backdrop, terrain mesh, and material
   assignment.

## Non-Goals Of This Template Reset

- no complete runtime implementation yet
- no backward-compatibility shims inside the new template
- no final builder integration yet
- no final prompt pipeline integration yet

## Reference Sources

- Three.js Docs: https://threejs.org/docs/
- Three.js TSL Docs / Wiki: https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language
- Learn Three.js Basics: https://github.com/bobbyroe/learn-three.js-basics
