# VR Experience Builder

## Goal

The `/builder` workspace should become the operational editing surface for
experience development. The design center is not a raw code editor and not a
general-purpose agent chat. It is a capability-oriented workstation that turns
small, well-scoped OpenCode runs into safe changes inside one experience.

The main reliability constraint remains unchanged: models perform better when
they receive one primary responsibility, one bounded edit set, and only the
minimum reference context required for the task.

## Current Repo State

### Implemented

- `/builder` exists inside the shared workspace shell.
- The shell layout is unified across `Catalog`, `Builder`, and `/opencode`.
- New experiences are scaffolded from the builder-oriented template.
- The template preview can be opened directly without scaffolding a temporary
  experience.
- The old template was archived under `src/lib/experiences/template_old`.
- A new fresh-start template now exists under `src/lib/experiences/template`.
- The new template is split into:
  - `index.ts`
  - `manifest.ts`
  - `state.ts`
  - `terrain.ts`
  - `sky.ts`
  - `atmosphere.ts`
  - `materials.ts`
  - `objects.ts`
  - `effects.ts`
  - `sounds.ts`
  - `lights.ts`
- The builder workstation layout is in place:
  - left capability rail
  - central agent panel with `Controls` and `Code`
  - embedded preview pane
- The `Code` tab is functional:
  - module source loads server-side
  - local edits track dirty state
  - `Save` and `Discard` are implemented
  - preview reloads after save
- The app owns one local OpenCode runtime per server process for provider auth
  and runtime reuse.
- The legacy broad runtime library was intentionally removed.
- A new bottom-up snippet library now exists under `src/lib/library/`.
- The minimal active 3D runtime was rebuilt and is currently limited to the
  pieces needed to keep preview and flight stable.

### Stable But Intentionally Incomplete

- The new snippet library is a scaffold only. It is not yet operational context
  for OpenCode.
- The `Controls` tab still renders placeholder prompt chips, log data, and
  version data.
- Builder prompt execution still uses a simple synchronous request path through
  `editExperienceModuleWithOpencode()` and `runOpencodePrompt()`.
- Saved OpenCode settings contain more model and output options than the runner
  currently applies.
- The preview still refreshes by full embed reload instead of runtime patching.

### Explicitly Missing

- no `promptAsync + event.subscribe()` builder pipeline yet
- no distinction between `new prompt` and `follow-up prompt`
- no scoped multi-file edit contract
- no generated reference context manifests
- no checkpoint model for prompt runs
- no model profile registry derived from the project model overview

## Builder UI Model

The pane layout is still valid, but the builder rail and controls model still
need to catch up to the new template structure.

### 1. Capability Rail

The rail must be a curated capability view in canonical order. It is not a raw
file tree and it should not mirror every template file one-to-one.

Rules:

- one entry equals one logical capability
- each visible capability has one stable primary file
- optional extensions remain explicit instead of being auto-discovered from the
  filesystem
- required, optional, and missing capabilities should remain visually distinct

Target visible baseline after the next builder refactor:

- `Terrain`
- `Sky`
- `Atmosphere`
- `Materials`
- `Objects`
- `Effects`
- `Sounds`
- `Lights`

Advanced-only entries:

- `Contract`
- `State`

### 2. Agent Panel

The center panel owns one selected capability and two top modes:

- `Controls`
- `Code`

The selected capability stays the same across both modes.

#### Controls mode

Controls mode should become the run console for OpenCode-backed edits.

Target regions:

1. prompt composer
2. capability-local controls
3. live run log
4. checkpoint / version surface

Current reality:

- prompt composer UI exists but is not wired
- control rendering is still placeholder-driven
- log surface is placeholder-only
- version surface is placeholder-only

#### Code mode

The code editor remains the direct inspection and manual edit surface for the
same capability boundary used by prompt runs.

Rules:

- keep the currently selected primary file in view
- if a capability later allows multiple editable files, expose them through a
  small explicit selector
- avoid turning this into a generic IDE shell

### 3. Preview Pane

The preview pane is a large embedded `/play/[id]` surface. It is currently good
enough for the first OpenCode loop, even though reloads are still full refreshes.

## New Architectural Direction

The builder now needs a stricter execution model than the original single-file
prompt wrapper.

### Prompt session modes

The builder should support two explicit run modes:

1. `new prompt`
   Start a fresh session with a fresh context pack.
2. `follow-up prompt`
   Reuse the active session for the selected capability and only append the next
   instruction.

This distinction is required for context hygiene. A new request should not
inherit stale conversation state by accident.

### File scope model

The original single-file restriction is too narrow for real module work. The
replacement is a three-layer contract:

1. `primary target`
   The main file for the selected capability.
2. `helper targets`
   Optional edit-allowed companion files.
3. `reference context`
   Read-only files such as README, manifests, and generated library summaries.

The UI can stay capability-based while the backend enforces this richer scope.

### Context engineering model

Prompt quality should come from deliberate context assembly, not from dumping
whole folders into the model.

The target context pack contains:

- capability scaffold rules
- model-specific prompt profile
- selected editable targets
- selected read-only references
- optional generated manifests for the new snippet library

## Template Refactor Direction

The file reset is already done in `src/lib/experiences/template`. The remaining
work is to make the builder, controls model, and library structure converge on
that new template.

Current fresh-start template files:

- `terrain.ts`
- `sky.ts`
- `atmosphere.ts`
- `materials.ts`
- `objects.ts`
- `effects.ts`
- `sounds.ts`
- `lights.ts`
- hidden kernel: `manifest.ts`, `state.ts`

User-facing meaning:

- `Terrain`
  shape and placement of the world base
- `Sky`
  visible sky and celestial backdrop
- `Atmosphere`
  fog, haze, weather, air medium
- `Materials`
  surface appearance and TSL-backed looks
- `Objects`
  placed scene content
- `Effects`
  post and transient visual effects
- `Sounds`
  audio scene
- `Lights`
  real light rig

Hidden kernel:

- `manifest.ts`
- `state.ts`

## Snippet Library Direction

The new `src/lib/library/` folder is the seed for the full reusable block
library. It should absorb the remaining reusable runtime code under
`src/lib/three` so the project has one shared building-block root.

Rules for the new library:

- keep runtime-ready blocks and reference snippets under the same library root
- separate runtime blocks and reference snippets by structure, not by
  top-level roots
- treat library entries as reusable building blocks, not as hidden ad-hoc
  dependencies
- add metadata and generated summaries later so OpenCode can receive targeted
  references without full-folder dumps
- grow it bottom-up from validated patterns only
- map snippet folders to visible builder surfaces instead of exposing them as
  raw technical categories

## Near-Term Milestones

### Milestone 1: Builder adoption of the new template

- align builder capability mapping with the new template files
- decide which layer files get controls first
- hide kernel files from the default user flow
- keep this phase collaborative and test it manually before broad rollout

### Milestone 2: Library consolidation

- move `src/lib/three` into `src/lib/library`
- separate runtime-ready blocks and snippet references within the library
- connect the new template to library imports

### Milestone 3: First runtime fill for the new template

- implement the first working slices for terrain, sky, lights, and materials
- keep ownership boundaries clear between the visible layer files

### Milestone 4: Async builder integration

- return to `promptAsync + event.subscribe()`
- stream status/diff/error into the builder log once the new layer model is in place

## Editor Choice

CodeMirror 6 remains the correct editor foundation for the `Code` tab.

Reasons:

- modular baseline
- good fit for Svelte + Vite
- enough capability for inspection and bounded edits
- avoids Monaco worker complexity for the current scope

Keep the editor behind one wrapper component and keep the surrounding chrome in
shadcn-svelte.
