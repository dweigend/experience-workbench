# VR Experience Builder

## Goal

The workspace needs a dedicated `/builder` route for creating and evolving
experiences through small, file-scoped OpenCode edits.

The key constraint is model reliability: small and medium models perform better
when they edit one clearly bounded responsibility at a time instead of trying to
rewrite a whole experience.

The next UI iteration should turn the builder from a simple module-edit form
into a file-oriented workstation with:

1. a left capability rail
2. a central agent panel with `Controls` and `Code` modes
3. an embedded live preview pane

## Current Status

### Implemented

- `/builder` route exists and uses the local OpenCode runtime.
- The workspace shell now uses one canonical global sidebar data source across
  `Catalog`, `Builder`, and `OpenCode`.
- New experiences are scaffolded from the builder-oriented template.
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
- The current builder component has been split into smaller Svelte modules so
  the new UI can now be implemented incrementally.
- The builder now exposes a workstation layout with:
  - a curated capability rail
  - a center agent panel with `Controls` and `Code`
  - an embedded preview pane based on `/play/[id]`
- The capability rail can open existing experiences or scaffold new ones from
  one dialog flow.
- The center panel supports a compact collapsed rail mode to prioritize the live
  preview.
- The `Code` tab now uses CodeMirror 6 through a dedicated wrapper component.
- The `Code` tab supports:
  - loading the selected module source
  - local edits with dirty tracking
  - explicit `Save` and `Discard` actions
  - preview refresh after successful save

### Implemented But Still Transitional

- Builder metadata still contains legacy compatibility for `scene.ts` and
  `config.ts`.
- Parameter metadata already exists through `parameters.ts` and currently
  supports `number`, `boolean`, and `color`.
- The preview refresh currently does a full embedded `/play/[id]` reload after
  save instead of an incremental runtime patch.
- Existing controls, logs, and version history in the `Controls` tab are still
  placeholders and are not yet driven by runtime or OpenCode data.
- The current save flow writes the selected source file directly and is ready
  for OpenCode-backed orchestration, but prompt execution is not yet wired into
  the new panel chrome.

## Target UI Model

The mockups define four conceptual areas. In the actual implementation they map
to three panes plus one tab switch inside the central pane.

### 1. Capability Rail

The left side defines builder areas. Each area corresponds to one primary file
or one primary responsibility in the experience architecture.

Examples:

- `world.ts`
- `environment.ts`
- `player.ts`
- `postfx.ts`
- `audio.ts`

This rail is not a raw filesystem browser. It is a curated view over known
builder capabilities in canonical order.

Rules:

- each entry corresponds to one logical capability
- the capability maps to one stable primary file
- extension modules remain opt-in and are added through known builder metadata
- the rail should visually distinguish required, optional, and missing modules

### 2. Agent Panel

The center panel is the heart of the builder. It is capability-aware, meaning
its content changes based on the selected module.

The panel has two top modes:

- `Controls`
- `Code`

The mode switch is a UI concern only. It does not change the selected
capability.

#### Controls mode

Controls mode should contain four stacked regions:

1. Prompt composer
2. Dynamic control list
3. Log placeholder
4. Versioning placeholder

##### Prompt composer

The prompt box is the primary edit instruction surface. It always scopes the
next OpenCode edit to the currently selected capability.

Requirements:

- text input at the top of the panel
- optional prompt suggestion chips below it
- explicit wording that the edit stays within the selected file boundary

##### Dynamic controls

Controls are authored parameters such as terrain height, shader tint, or flight
smoothing. The builder should render them dynamically for the selected
capability.

Current repo reality:

- declarative parameters already exist in `parameters.ts`
- the existing type system supports `number`, `boolean`, and `color`
- default control should be a slider

Target behavior:

- sliders are the default widget
- booleans render as switches
- colors render as color pickers
- control order should remain intentional and stable
- the selected capability should only show controls relevant to that capability

Open question for implementation:

- today parameter definitions are centralized in `parameters.ts`
- the target UX wants controls to feel capability-local
- the clean path is to keep a declarative parameter contract, but add ownership
  metadata so the UI can filter controls by capability without moving runtime
  logic into view code

##### Log placeholder

The lower-left box is reserved for a live OpenCode text stream.

Important:

- the current UI still uses a placeholder panel only
- log streaming remains a follow-up step after the first backend integration

TODO:

- add a dedicated stream reader surface for runtime and agent logs
- define whether logs are SSE, WebSocket, or request-scoped polling

##### Versioning placeholder

The lower-right box is reserved for git tree or checkpoint visualization.

Important:

- the current UI still uses a placeholder panel only
- rollback and checkpoints remain a later workflow milestone

TODO:

- define an experience-local checkpoint model that does not create nested git
  repositories
- expose checkpoint metadata in the builder UI
- add rollback and diff navigation only after the underlying model is stable

### 3. Code Mode

The code editor is not a separate page. It is the second mode inside the agent
panel.

Requirements:

- show the currently selected primary file
- support syntax highlighting
- keep the editor visually simple and low-overhead
- if a capability maps to multiple editable files, show a small file selector
  above the editor

The code surface is primarily for inspection and direct edits around the same
capability boundary that the prompt editor uses.

### Current Integration State

The current implementation treats the `Code` tab as the first fully functional
 editing surface inside the new workstation chrome.

Implemented:

- selected builder module source is loaded server-side
- edits stay scoped to the selected module file
- save uses a revision token to avoid blind overwrite races
- discard resets local state to the last loaded server version
- preview reload is triggered after successful save

Still missing:

- prompt submission from the `Controls` tab into OpenCode
- module-aware prompt construction
- log streaming from OpenCode runs back into the panel
- checkpoint/version metadata tied to saved edits

## Recommended Editor Choice

For this project, prefer CodeMirror 6 for the embedded code surface.

### Why CodeMirror 6

- the official docs describe a baseline setup through `basicSetup` plus language
  packages such as `@codemirror/lang-javascript`
- CodeMirror 6 is modular, so the builder can start with a small editor surface
  instead of importing an entire IDE stack
- the packages are ESM-first and fit the repo's Vite-based Svelte setup well
- the MVP does not require Monaco-level IDE features such as full VS Code parity

### Why Not Monaco First

- Monaco is the VS Code editor stack and is heavier than this MVP needs
- it usually brings worker and bundling complexity that is unnecessary for a
  simple embedded capability editor

### Why Not Ace First

- Ace is simpler than Monaco, but it is a weaker long-term fit for a modern,
  modular Svelte 5 + Vite code surface
- CodeMirror gives a cleaner path from a small syntax-highlighted viewer to a
  more capable editor without swapping foundations later

### Integration Rule

Keep the editor behind one dedicated wrapper component. The surrounding builder
chrome should still use shadcn-svelte for:

- tabs
- cards
- labels
- buttons
- file selectors
- scroll containers

## 4. Live Preview Pane

The right side should become a large embedded 3D preview of the current flight
experience so the user can immediately see the impact of changes.

Current repo reality:

- preview still uses the `/play/[id]` runtime
- the builder now hosts that runtime inline through an embedded preview pane

Target behavior:

- keep the live preview visible while working in `Controls` or `Code`
- preserve the same selected experience across the rail, agent panel, and
  preview
- support a focused fullscreen or expand action later if needed

Deliberately deferred for the first UI pass:

- true in-place live reload orchestration between editor and preview
- inline render error overlays
- preview session persistence and performance tooling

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

These are transition-only affordances in the builder code, not part of the
target architecture.

## File Responsibilities

### `manifest.ts`

Contract only:

- identity
- version
- default scene, camera, and spawn values
- lifecycle wiring

Do not place large runtime logic here.

### `state.ts`

Single source of truth for mutable runtime state shape.

- world objects
- environment objects
- camera and player references
- transient runtime flags

Keep it limited to types and state-shape helpers.

### `parameters.ts`

Parameter definitions only.

- no scene mutations
- no player mutations
- no side effects

This file is especially important for the new builder UI because the control
panel will eventually derive its widgets from declarative metadata here plus
capability ownership metadata.

### `player.ts`

Only player-specific logic.

- player setup and config helpers
- input forwarding
- movement and flight tuning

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
- sun and light positioning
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

## Builder Workflow

### Current Workflow

1. Select an existing experience or create a new one from the local scaffold.
2. Choose a capability in the left rail.
3. Use `Controls` for placeholders and prompt composition.
4. Use `Code` to inspect or edit the selected module file directly.
5. Save or discard local edits.
6. Preview the result in the embedded `/play/[id]` pane.

### Target Workflow

1. Select an experience.
2. Pick a capability from the left rail.
3. Use the `Controls` tab to prompt and adjust capability-local controls.
4. Submit a module-scoped OpenCode task.
5. Review streamed logs, proposed edits, and checkpoint metadata.
6. Switch to the `Code` tab when direct inspection or manual edits are needed.
7. Observe the live preview pane while iterating.
8. Use checkpoint navigation once the backend model exists.

## Implementation Principles

- reuse the existing singleton local OpenCode runtime
- keep file edits scoped through dedicated OpenCode prompt builders
- keep discovery, scaffolding, builder metadata, and OpenCode prompt execution
  in separate modules
- new experiences should use the builder-oriented scaffold immediately
- prefer shadcn-svelte components for all builder chrome
- use custom CSS and Bits UI only where the component library does not provide a
  suitable primitive
- keep the embedded editor isolated behind one component instead of letting
  editor-specific code leak through the builder surface

## Deliberately Deferred

- live OpenCode log streaming
- checkpoint visualization and rollback UI
- automated migration of legacy experiences to the new structure
- uncontrolled multi-file agent edits in one action

## Next Development Steps

1. Wire the `Controls` tab to OpenCode so prompts execute against the currently
   selected module boundary.
2. Introduce a curated prompt catalog plus module-specific prompt presets.
3. Replace placeholder controls with capability-aware parameter rendering from
   declarative metadata.
4. Define and implement an experience-local checkpoint model that avoids nested
   git repositories.
5. Rework the builder template so modular UI surfaces and builder metadata are
   first-class instead of follow-up additions.
6. Implement log streaming and checkpoint browsing after the backend contracts
   are stable.

## Open Architecture Questions

### 1. Experience Versioning Without Nested Git

Nested git repositories inside `src/lib/experiences/*` are the wrong fit for
this project because the whole app already lives in one parent repository.

Recommended direction:

- keep one top-level git repository only
- store experience checkpoints as app-managed metadata, not as nested git state
- create checkpoint snapshots per experience in a dedicated app folder such as:

```text
.local/builder-checkpoints/<experience-id>/<timestamp>/
```

- each checkpoint stores:
  - changed file list
  - serialized prompt metadata
  - base revision
  - optional diff patch or full file snapshots

This gives the builder rollback/history semantics without fighting GitHub or
creating a second repository model inside the app tree.

### 2. Prompt Catalog And Module-Specific Prompting

The builder should not rely on ad hoc free-text prompting alone.

Recommended direction:

- keep one shared prompt catalog for reusable edit intents
- add module-specific prompt presets per builder capability
- keep prompts declarative and versioned in the main repo

Suggested structure:

```text
src/lib/builder-prompts/catalog.ts
src/lib/builder-prompts/modules/manifest.ts
src/lib/builder-prompts/modules/world.ts
src/lib/builder-prompts/modules/environment.ts
```

Each module prompt definition should contain:

- system framing
- allowed file boundary
- module-specific examples
- guardrails for what must not be edited

### 3. Template Rework For Modular UI

The builder-oriented template already splits runtime code by capability, but it
still needs a second pass so UI-facing and builder-facing metadata are easier to
derive.

Recommended direction:

- keep the runtime files flat and capability-oriented
- add first-class builder metadata for:
  - capability ordering
  - parameter ownership
  - prompt ownership
  - optional UI surfaces per capability
- avoid pushing UI assembly logic into the Svelte view layer

## References

- shadcn-svelte Sidebar, Tabs, Slider, Scroll Area, and Resizable docs:
  https://www.shadcn-svelte.com/
- CodeMirror system guide and setup docs: https://codemirror.net/docs/guide/
- CodeMirror reference docs: https://codemirror.net/docs/ref/
- Monaco Editor overview: https://microsoft.github.io/monaco-editor/
- Three.js Scene Graph: https://threejs.org/manual/en/scenegraph
- Three.js How To Update Things: https://threejs.org/manual/en/how-to-update-things.html
- Three.js Object3D: https://threejs.org/docs/pages/Object3D.html
- Three.js InstancedMesh: https://threejs.org/docs/pages/InstancedMesh.html
- Three.js ShaderMaterial: https://threejs.org/docs/pages/ShaderMaterial.html
- Three.js Shading Language:
  https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language
