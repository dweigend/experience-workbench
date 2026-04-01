# Tree-Based Builder Editor Refactor

## Goal

This document bundles the current editor and builder refactor direction into one
concrete concept for the next iteration of the workspace.

The central proposal is:

- move the builder from a module rail to a template-driven authoring tree
- keep the preview viewport as a first-class surface
- keep OpenCode as the native editing engine
- keep a real code editor in the product
- avoid turning the workspace into a general-purpose Three.js editor

The product target is not "a free 3D scene editor". The target is a constrained
authoring environment for flight simulation experiences built on the project
template.

---

## Executive Summary

The current repository is already closer to a tree-based editor than it first
appears.

Today the builder already has:

- stable template modules such as `terrain`, `sky`, `atmosphere`, `materials`,
  `objects`, `effects`, `sounds`, and `lights`
- a code editor surface
- a live preview surface
- a native OpenCode integration with intentionally bounded edit scope
- a strong ownership model in the template documentation

What is missing is not a completely new system. What is missing is an
editor-shaped shell and a stronger authoring model.

My recommendation is:

1. introduce a semantic authoring tree above the current module model
2. treat the tree as the canonical editor navigation model
3. keep real experience folders and files as the storage and edit boundaries
4. derive inspector panels and OpenCode scope from tree selection
5. delay any fully free scene graph or raw Three.js object tree until there is a
   proven product need

This is the KISS path because it changes the interaction model without forcing a
full runtime rewrite on day one.

---

## Interview Synthesis

This section captures the current product and architecture decisions from the
latest working discussion.

These should be treated as the active direction for the next refactor unless
newer documents explicitly replace them.

### Product Positioning

The builder remains an evolution of the current system, not a separate product
or a disconnected greenfield tool.

However, the internal refactor can be radical.

The current builder architecture does **not** need to be preserved for
compatibility if that would keep the wrong abstractions alive.

The intended result is:

- same broad workspace purpose
- same repo
- same overall builder shell idea
- new internal authoring model
- new experience folder structure
- stronger OpenCode-first workflow

### Primary Success Metrics

The refactor should be judged primarily by these outcomes:

1. OpenCode is the real foundation of the system
2. top-layer features are derived from OpenCode capabilities instead of
   parallel custom abstractions
3. code stays clean, modular, readable, and easy to extend
4. experience file and folder management is explicit and well-structured
5. the tree structure is clear and reliable
6. the system incorporates strong Three.js best practices where relevant
7. the result is clear enough to serve as a learning reference for students

### Guiding Principles

The strongest architecture priorities are:

- maximum clarity over maximum prototyping speed
- clean separation of concerns
- opinionated, restrictive structure over permissive flexibility
- folder and code truth over abstract editor-only documents
- first-principles reasoning and official documentation over ad-hoc patterns

This has one practical implication for implementation work:

- check the original library docs first
- prefer Context7 or official documentation before inventing patterns locally

---

## Current Working Decisions

### 1. Folder-First Ground Truth

The concrete experience in the repository is the source of truth.

The new builder should always operate on a real local experience folder.

The intended workflow is:

1. create a new experience folder with a unique id
2. scaffold a template into that folder
3. edit that real project through the builder
4. export or continue the project outside the builder later if needed

The builder should not introduce a separate canonical editor document model that
then generates files afterward.

### 2. Semantic Tree Derived From Real Folders

The editor tree should be derived dynamically from the real folder structure.

There should **not** be a second explicit tree definition file per experience.

However, the tree should also not be a completely free filesystem browser.

The current target is a hybrid:

- concrete instance tree from real folders and files
- allowed structure from central schema or registry rules

This avoids duplicate source-of-truth problems while keeping the system strict
enough for editor logic, scaffolding, validation, and OpenCode prompts.

The important extension is that the tree should not only express structure.

It should also carry the metadata needed to route OpenCode correctly without
falling back to app-built prompt assembly.

### 3. Strongly Opinionated Structure

The system should remain highly opinionated and restrictive.

Users and coding LLMs should not be able to invent arbitrary structural folder
types.

The structure should allow only approved node types and only approved
parent-child relationships.

Examples of intended singleton-style structural concepts:

- `world`
- `terrain`
- `sky`
- `atmosphere`
- `lighting`

Examples of intended collection-style concepts:

- `objects`
- `effects`
- `audio`
- `utilities`

This structure should be designed for clean authoring and reduced ambiguity, not
for maximum generality.

### 4. Physical Structure Changes

If a concept such as `sky` is removed, that removal should be physical in the
experience structure.

In other words:

- node deletion removes the corresponding folder or files
- the system should remain valid without that optional part

The experience code should tolerate missing optional layers cleanly.

### 5. World Node For Shared Global State

There should be a higher-level node such as `world` that owns shared global
values.

This node is the right home for concepts like:

- global environment settings
- world-level signals
- cross-layer shared values
- later perhaps day cycle, weather, or environment presets

The preferred architecture is:

- clear semantic ownership
- shared world-level state where needed
- signal-style or event-style coordination where useful
- minimal direct cross-layer dependency

The system should avoid "god objects" or tightly coupled cross-import patterns.

### 6. Node As The Primary Editing Unit

The main editing unit should be the selected semantic node, not an arbitrary raw
file.

In practice this means:

- a folder represents a node such as `sky`
- that node may contain multiple files and subfolders
- selecting `sky` means the effective scope is the whole `sky` node
- selecting a deeper child such as `rain` means the scope becomes narrower

So the builder should think in:

- selected authoring node
- derived folder scope
- derived file scope

not in a flat file picker.

It should also think in:

- selected `nodeKind`
- derived primary file
- derived reference files
- recommended skills
- allowed agents
- expected LSP and formatter behavior
- validation profile

That is the key shift from “choose a file and build a prompt” toward “choose a
semantic node and let the tree route OpenCode”.

### 7. AI-First Workspace

The product direction is explicitly AI-first.

OpenCode should remain the most prominent and structurally central layer.

The visual editor exists to:

- focus selection
- expose properties
- show code when needed
- support preview-driven iteration
- constrain and clarify AI actions

This is not meant to become a primarily manual visual editor with AI as an
optional enhancement.

This also means the app should not build a second context-management system on
top of OpenCode.

The intended stack is:

- tree selection narrows domain scope
- OpenCode agents and skills provide selective context
- `LSP` and formatters follow the real file type
- the app projects the result into the editor shell

### 8. WebGPU-Only Runtime Direction

The rendering direction should be explicit:

- the new builder and preview runtime should target WebGPU only
- old WebGL compatibility paths should be removed during the refactor
- TSL-aligned shader and material workflows should be treated as the upstream
  default direction

This means the refactor should not preserve a second WebGL code path just for
legacy compatibility.

### 9. Two Clear AI Editing Modes

The system should expose two clearly separated editing modes rather than a
single blended AI surface.

The intended shape is:

1. a global design mode
   - can operate on the whole experience
   - can restructure and edit across files
   - uses stronger models

2. a focused edit mode
   - defaults to the currently selected node or narrower file scope
   - is the normal one-shot edit flow
   - preserves strong scope clarity

The current builder problem of "only one file ever" should be solved.

But the solution should still preserve strong and visible scope boundaries.

### 10. Single Experience Focus

The workspace should always focus on one experience at a time.

No multi-experience editing should be supported in the same active builder
context.

The builder is intended as a persistent studio workspace for one selected
experience.

Useful follow-up capabilities include:

- duplicate experience
- create variants
- return to existing local experiences later

### 11. Prototyping Goal

The target output is a local, clickable, flyable prototype experience.

The builder is not trying to become the final long-term production IDE for
shipping the finished standalone application.

Its job is:

- prototype quickly
- keep the project structured
- make AI-assisted iteration strong
- produce an exportable folder that can later be continued elsewhere if needed

### 12. UI Direction

The broad shell layout can remain recognizable:

- horizontal or top-level menu structure where already useful
- tree or explorer area
- controls and code surface
- live preview surface

But the internals should be rebuilt around the new authoring model.

The current UI should not force preservation of the old architecture.

### 13. Tree UI Direction

The explorer should be a custom authoring tree, not a generic free-form file
browser.

Given the current component ecosystem:

- `shadcn-svelte` does not provide a ready-made tree component
- Bits UI is the right primitive layer because it is explicitly headless and
  composition-oriented
- icons should be first-class and semantically meaningful

The tree should emphasize semantic node types, not only filenames.

### 14. Hard Structure Rules, Soft Performance Rules

Structural rules should be enforced technically.

Examples:

- allowed node types
- singleton constraints
- allowed parent-child relationships
- allowed scaffold and deletion operations

This is especially important because coding LLMs should work against the same
clear structure rules.

Performance and device-budget concerns should not be the first hard constraint
layer.

Those should begin as:

- coding standards
- LLM instructions
- review guidance
- later optional diagnostics and runtime validation

This avoids encoding weak heuristics as rigid structural law too early.

### 15. Tool-Based Structural Actions

Structural changes should remain explicit operations.

Humans and coding LLMs should be able to create, remove, or reshape allowed
nodes through tools and editor actions.

The intended direction is not unrestricted filesystem mutation.

It is:

- constrained structural actions
- backed by approved templates or scaffold patterns
- aligned with the same schema or registry rules used by the editor

This should make the builder easier for both people and AI systems to use
correctly.

---

## How This Fits The Other Dev Notes

This document should not be read in isolation.

The newer notes in `dev/` already point toward a surprisingly consistent
direction:

- `dev/opencode-native-builder-refactor.md`
  argues that the UI selection model and the workflow execution model should be
  separated cleanly
- `dev/builder-intent-to-module-research.md`
  argues that planning and ownership routing should happen before execution
- `dev/BUILDER-WORKSPACE.md`
  documents the current shell-safe metadata boundary and isolated preview model
- `dev/Ideas/xrblocks-mini-report.md`
  argues for a more product-like preview surface, capability presets, and a
  stronger ladder from template to recipe to showcase

The strongest synthesis across those documents is:

1. the **authoring tree** should become the canonical editor-facing structure
2. OpenCode should remain the canonical **execution and workflow** substrate
3. planning should evolve from "intent -> module" toward "intent -> authoring
   node"
4. the preview should remain isolated, but become more editor-aware and more
   explicit as a product surface

That means the next refactor is not one large rewrite.

It is a coordinated layering move:

- tree for authoring
- OpenCode for execution
- planner for routing
- isolated preview runtime for rendering

This is important because it keeps the current brainstorm threads compatible
instead of letting them drift into separate architectures.

---

## Documentation Grounding

The main architectural recommendations in this document should stay close to the
official upstream documentation.

### OpenCode grounding

The official OpenCode SDK describes itself as a type-safe JS/TS client for the
OpenCode server and exposes `Session`, `Message`, and `Part` as first-class
types.

That is a strong signal that the builder should treat OpenCode workflow data as
native structure rather than recreating a second custom workflow model too
early.

The official docs also make clear that:

- tool behavior is controlled through `permission`
- OpenCode can be extended through custom tools and MCP servers
- built-in search and listing rely on ripgrep and respect `.gitignore` by
  default

That has direct consequences for this repository:

- the builder should model AI actions around explicit permissions and tools
- allowed structural actions can later become custom tools
- local experience storage must account for `.gitignore` behavior if ignored
  folders are introduced

### Three.js grounding

The official Three.js docs reinforce three important points:

1. the scene graph is a real runtime hierarchy and can become low-level quickly
2. `WebGPURenderer` is the new alternative to `WebGLRenderer`
3. TSL is a node-based shader abstraction written in JavaScript and designed for
   productive, maintainable shader creation

This supports the direction in this document:

- keep the main editor tree semantic, not a raw runtime scene graph
- align the preview and runtime on a WebGPU-only path for the new system
- keep code and text editing first-class instead of forcing a purely visual
  shader workflow

### Three.js editor grounding

The upstream editor source also supports selective borrowing rather than direct
copying.

The editor keeps a central in-memory state for scene, camera, history, scripts,
and related registries, builds its outliner from the current scene hierarchy,
and renders the viewport inside the same app state.

That makes it a good product reference, but not a direct architecture template
for this repository's isolated preview model.

### UI library grounding

The current UI direction also still holds after checking the docs:

- `shadcn-svelte` does not currently ship a dedicated tree component in the
  official component list
- Bits UI is explicitly documented as a headless Svelte component library with
  strong composition and styling control

So a custom authoring tree built from headless primitives remains the right
direction.

### Reference links

- OpenCode SDK: <https://opencode.ai/docs/sdk/>
- OpenCode Tools: <https://opencode.ai/docs/tools>
- OpenCode Permissions: <https://opencode.ai/docs/permissions>
- Three.js WebGPURenderer docs:
  <https://threejs.org/docs/pages/WebGPURenderer.html>
- Three.js Shading Language wiki:
  <https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language>
- Three.js editor source:
  <https://github.com/mrdoob/three.js/tree/dev/editor>
- shadcn-svelte components:
  <https://www.shadcn-svelte.com/docs/components>
- Bits UI introduction: <https://www.bits-ui.com/docs/introduction>

---

## Repo Assessment

### What exists today

The repository already contains the major product pieces:

- `src/lib/experiences/builder.ts`
  Defines the canonical template modules, their grouping, descriptions, rules,
  and prompt hints.
- `dev/BUILDER-WORKSPACE.md`
  States clearly that the builder is capability-oriented, not a filesystem
  browser, and that the active MVP is a strict single-file OpenCode edit flow.
- `src/lib/experiences/template/README.md`
  Defines a strong ownership model by layer and already describes the template
  in concepts like terrain, sky, atmosphere, lights, and materials.
- `src/lib/components/builder/builder-preview-pane.svelte`
  Already embeds the live preview.
- `src/lib/components/builder/builder-agent-code-tab.svelte`
  Already provides a real code editor for the selected module.
- `src/lib/opencode/*.server.ts`
  Already provides the native OpenCode execution layer.

### What the current model optimizes for

The current builder optimizes for:

- safe shell rendering
- simple discovery
- explicit template ownership
- strict single-file edits
- minimal orchestration complexity

This is all good.

### Where the current model feels weak

The current builder is still mostly shaped like:

- "pick one module"
- "edit one file"
- "view one preview"

It does not yet feel like:

- "open the world"
- "inspect the world structure"
- "adjust one semantic part of the simulation"
- "switch between visual controls, code, and AI for the same selected node"

That is exactly where the tree model helps.

---

## Current Data Model

### Builder model

Today the builder selection model is centered on `ExperienceBuilderModuleId` in
`src/lib/experiences/builder.ts`.

This produces a flat set of modules:

- `terrain`
- `sky`
- `atmosphere`
- `materials`
- `objects`
- `effects`
- `sounds`
- `lights`
- `manifest`
- `state`

The route then loads:

- selected experience
- selected module
- selected module definition
- selected module source
- selected module parameters
- latest builder run and restore points

This is visible in `src/routes/builder/+page.server.ts`.

### Experience runtime model

Today the runtime contract in `src/lib/experiences/types.ts` is still centered
on an older manifest-driven experience model:

- `ExperienceManifest`
- `ParameterDef[]`
- `OutputDef[]`
- `SceneConfig`
- `CameraConfig`
- `SpawnConfig`
- `applySettings( id, value, ... )`

This model is useful for stable runtime contracts, but it is not yet a strong
editor authoring model.

### File discovery model

Today discovery in `src/lib/experiences/discovery.server.ts` still treats the
workspace as:

- one experience directory
- a list of files
- preview availability based on `index.ts`

This is fine for shell-safe discovery, but it is not enough for a proper
authoring tree.

### Important observation

The repository does not have one single data model today. It has three:

- a runtime manifest model
- a builder module selection model
- a filesystem discovery model

The proposed tree structure is valuable because it can become the missing
product-facing authoring model that sits above those three.

---

## Why A Tree Is Better

### The tree matches the mental model

For the target product, users do not think in files first.

They think in world parts:

- scene
- camera
- terrain
- sky
- atmosphere
- lights
- landmarks
- effects

That is exactly why the Three.js editor feels clearer at first glance. The user
can inspect the world through structure, not only through files or prompts.

### The tree fits the template

This repository is not building arbitrary experiences. It is building template-
based flight simulations.

That means a tree is not a burden here. It is actually an advantage, because the
template already defines the stable semantic nodes.

### The tree improves AI collaboration

OpenCode works better when selection is concrete and ownership is explicit.

Instead of:

- "Edit `terrain.ts`"

the system can move toward:

- "Selected node: Terrain > Shape"
- "Selected node: Sky > Sun disc"
- "Selected node: Lights > Main sun"

That gives much stronger prompt context and better intent routing while still
mapping to the same file underneath.

### The tree reduces editor anxiety

A constrained authoring tree makes the system feel curated.

That matters because your product should communicate:

- there is a right structure
- the world already has a foundation
- you are editing within a known simulation architecture

That is a better product signal than a blank or overly free scene editor.

---

## Important Recommendation

The tree should be a **semantic authoring tree**, not a raw Three.js scene tree.

This distinction matters a lot.

### Do not start with a raw scene graph

Do not make the main editor tree equal to:

- every `THREE.Object3D`
- every helper node
- every material instance
- every mesh
- every light

That would move the product toward a generic DCC-style scene editor and away
from the template-first flight-sim builder.

### Start with a constrained authoring tree

The initial tree should look more like:

- Scene
- Camera
- World
- Terrain
- Sky
- Atmosphere
- Lighting
- Materials
- Objects
- Effects
- Sounds
- Advanced

And then optional children such as:

- Terrain > Shape
- Terrain > Material
- Sky > Dome
- Sky > Sun
- Atmosphere > Fog
- Lighting > Sun light
- Objects > Landmarks
- Effects > Post processing

This keeps the product semantic and stable.

---

## Proposed Target Model

## 1. Authoring Tree

Introduce a new editor-facing structure such as:

```ts
type AuthoringNodeId =
  | "scene"
  | "camera"
  | "world"
  | "terrain"
  | "terrain.shape"
  | "terrain.material"
  | "sky"
  | "sky.dome"
  | "sky.sun"
  | "atmosphere"
  | "atmosphere.fog"
  | "lighting"
  | "lighting.sun"
  | "materials"
  | "objects"
  | "effects"
  | "sounds"
  | "advanced.manifest"
  | "advanced.state";
```

Each node should describe:

- label
- parent id
- category
- whether it is visible by default
- backing folder path
- entry files or owned files
- control source
- code edit scope
- OpenCode prompt hints

This becomes the canonical selection model of the editor.

## 2. Backing Folder Mapping

Do not reduce the new tree back into the old flat module model.

Instead, let tree nodes map to real folder scopes and owned files:

- `terrain` -> `terrain/` plus its entry files
- `sky` -> `sky/` plus its entry files
- `atmosphere` -> `atmosphere/` plus its entry files
- `lighting` -> `lighting/` plus its entry files
- `objects` -> `objects/` collection children
- `audio` -> `audio/` collection children

This is the key KISS move:

- new authoring model
- same real project underneath

## 3. Inspector Model

Each tree node should expose one or more inspector sections:

- controls
- summary
- code
- AI actions
- diagnostics

The existing placeholder `listExperienceBuilderModuleParameters()` in
`src/lib/experiences/builder.server.ts` is the natural place to evolve toward a
real structured inspector projection.

Instead of only returning a flat `ParameterDef[]`, the next model should return
something like:

```ts
interface BuilderInspectorSection {
  id: string;
  title: string;
  kind: "controls" | "summary" | "actions" | "diagnostics";
  fields: BuilderInspectorField[];
}
```

That would align the product much more closely with the tree model.

## 4. Code Model

The code editor stays first-class.

Every selected tree node should resolve to:

- one primary file to edit
- optional reference files to read
- one OpenCode scope

This is already mostly present in `src/lib/experiences/builder.ts` through:

- `fileName`
- `referenceFileNames`
- `rules`
- `promptHints`

The tree should reuse these instead of inventing a second prompt system.

## 5. Preview Model

The preview should remain a stable embedded iframe in product architecture.

Do not collapse the preview into the builder shell state in the style of the
upstream Three.js editor.

The current `builder-preview-pane.svelte` is a good base because it preserves a
hard boundary between:

- shell-safe builder UI
- executable experience runtime
- runtime crash handling

However, the current preview implementation should still be refactored
internally.

Today the preview path is:

- `builder-preview-pane.svelte` embeds `/play/[id]?embed=1`
- `src/routes/play/[id]/+page.svelte` boots the runtime directly
- that route currently creates its own `THREE.WebGLRenderer`
- `src/lib/experiences/loader.ts` then loads the manifest and runs the
  experience inside that route-owned runtime

That isolation model is good and should stay.

What should change is the internal runtime contract and renderer boot path.

---

## Proposed UI Shape

The recommended KISS workspace is:

- left pane: Authoring tree
- center pane: Preview viewport
- right pane: Inspector and code/AI tabs

### Left Pane

Contains:

- experience selector
- authoring tree
- maybe version or restore badge

The tree is the primary navigation model.

### Center Pane

Contains:

- preview
- small viewport toolbar later if needed
- maybe mode badges such as "preview ready", "runtime error", "autosave"

### Right Pane

Contains tabs:

- `Properties`
- `Code`
- `Prompt`
- `Logs`

`Properties` should be the default tab for most visible authoring nodes.

`Code` should remain available for every node backed by a file.

`Prompt` should be scoped to the current node and reuse existing OpenCode flow.

`Logs` can surface builder runs and validation output.

---

## Preview And Renderer Refactor

This is the most important addition to the earlier concept.

The tree refactor should not rewrite the preview boundary, but it should
replace the current WebGL-specific preview runtime with a WebGPU-only preview
runtime.

### Current preview strengths

The current repository already has a strong preview shape:

- the builder embeds preview as an `iframe`
- shell routes stay independent from executable experience imports
- preview failures are trapped inside the preview surface
- loading is lazy through the runtime import boundary

Those are real strengths and should not be thrown away just to imitate the
Three.js editor viewport model.

### Current preview weaknesses

The current implementation is still too WebGL-specific in two key places:

- `src/routes/play/[id]/+page.svelte` directly creates
  `new THREE.WebGLRenderer(...)`
- `src/lib/experiences/types.ts` defines `SetupContext.renderer` as
  `THREE.WebGLRenderer`

That means the current runtime contract makes WebGL the assumed renderer even
before any experience code runs.

If the product direction is WebGPU-only, that assumption should be removed
early.

### Recommended target shape

Keep the **separate preview runtime**.

Refactor it into a more explicit preview host with three responsibilities:

1. renderer boot
2. runtime lifecycle and error boundary
3. shell bridge for editor-aware preview actions

### KISS renderer strategy

Introduce a dedicated preview renderer creation module.

Suggested direction:

- `src/lib/experiences/preview-renderer.ts`
- `src/lib/experiences/preview-host.ts`

The renderer path should be based on `WebGPURenderer`.

The official Three.js docs describe `WebGPURenderer` as the new alternative to
`WebGLRenderer`, and note that it tries WebGPU first and falls back to a WebGL 2
backend by default when WebGPU is unavailable.

For the new system, the product decision is stricter than that default fallback
behavior.

So the implementation target should be:

1. create a `WebGPURenderer`-based preview path
2. remove app-level `WebGLRenderer` fallback logic
3. treat missing WebGPU support as unsupported environment rather than as a
   second renderer path

This keeps the architecture unambiguous and aligned with the product target.

### Contract change required

The most important contract change is:

- stop treating `SetupContext.renderer` as `THREE.WebGLRenderer`

There are two realistic KISS options:

1. define a small renderer interface for the experience contract
2. temporarily use a union type during migration

The small interface is cleaner long term, but the union is likely the faster
first refactor.

The main goal is simple:

- experience setup code should no longer assume the old `WebGLRenderer`
  contract by type

### Do not copy the Three.js editor state model

The upstream Three.js editor keeps viewport and editor shell in one shared app
state.

That gives very direct live editing, but it also removes the failure boundary
that this repository currently benefits from.

For this project, the better hybrid is:

- integrated editor shell UX
- isolated preview runtime process boundary
- explicit serialized communication between both

### Add a shell-to-preview bridge

This is the missing piece for combining both worlds.

The builder shell should not directly control Three.js objects in the preview.

Instead, add a small message bridge between shell and preview.

Suggested message types:

- `preview:ready`
- `preview:error`
- `preview:renderer`
- `preview:camera`
- `preview:selection-snapshot`
- `shell:focus-node`
- `shell:reset-camera`
- `shell:toggle-helper`
- `shell:reload`

This creates a more editor-like feel without abandoning isolation.

### Keep save-and-reload before hot mutation

The KISS version should **not** attempt live in-memory patching of running
experience code.

The first strong workflow is:

1. edit file
2. save file
3. reload preview
4. reconnect preview bridge

This is slower than a fully shared in-app viewport, but much safer and far
easier to reason about.

### Preview product direction

The `xrblocks` note is helpful here.

The preview should gradually become more than "just an iframe that renders":

- show active renderer mode
- show preview readiness state
- expose reset camera and reload affordances
- expose a small control hint layer where useful
- surface runtime errors cleanly in place

That moves the preview toward a real simulator surface without changing the
fundamental boundary.

---

## KISS Implementation Strategy

## Phase 1: Tree Shell And Folder Model

Introduce:

- a central authoring schema or registry
- a tree panel component
- selection state based on authoring node id
- a mapping from tree node to real folder scope

Keep:

- current preview iframe shell boundary
- current code editor
- current OpenCode core

Outcome:

- the product feels like an editor
- no hard runtime migration yet

## Phase 2: Real Inspector Data

Replace the current placeholder `selectedModuleParameters` path with structured
inspector data derived from the selected authoring node.

That means:

- fields become grouped
- node-specific labels become possible
- empty states become node-aware

Outcome:

- tree selection shows meaningful controls
- properties no longer feel bolted on

## Phase 3: Preview Runtime Extraction

Extract the preview boot logic out of `src/routes/play/[id]/+page.svelte`
without changing the public route shape.

Goals:

- isolate renderer creation
- isolate preview lifecycle handling
- remove the old route-level WebGL boot path
- keep the route component thin

Outcome:

- cleaner runtime boundary
- easier WebGPU migration
- easier preview instrumentation

## Phase 4: WebGPU-Only Renderer Contract

Change the runtime types so the preview no longer contains any WebGL contract.

Goals:

- abstract `SetupContext.renderer`
- support WebGPU-native preview boot
- remove WebGL fallback from the new architecture

Outcome:

- clean renderer contract
- no dual-renderer maintenance path

## Phase 5: Semantic Subnodes

Add children inside the main layers only where it improves clarity.

Examples:

- `Terrain > Shape`
- `Terrain > Surface`
- `Sky > Dome`
- `Sky > Sun`
- `Atmosphere > Fog`
- `Lighting > Sun`

These still map to one file at first.

Outcome:

- better granularity for prompts and inspector UX
- no forced file splitting yet

## Phase 6: Preview Bridge

Add a small shell/runtime bridge so the isolated preview becomes editor-aware.

Goals:

- receive renderer and readiness state
- allow focus and reset actions from the shell
- prepare for later selection overlays or debug helpers

Outcome:

- more elegant editor feel
- preserved crash isolation

## Phase 7: Optional File Splitting

Only after the editor proves the tree valuable should the repo consider
splitting some layer files further.

Examples:

- `sky.ts` into `sky.ts` + `sky-sun.ts`
- `terrain.ts` into `terrain-shape.ts` + `terrain-surface.ts`

This should happen only if:

- the tree repeatedly points to too many unrelated controls in one file
- OpenCode prompts become too broad even with node-scoped guidance

Until then, node-to-file many-to-one mapping is enough.

---

## Impact On Current Data Model

This is the central architectural point of the refactor.

### What changes

The primary editor selection key changes from:

- `selectedModuleId`

to:

- `selectedAuthoringNodeId`

That is a real model change.

### What does not need to change immediately

These can remain in place at first:

- filesystem experience discovery
- current experience directory layout
- module file names
- current source read/write model
- current OpenCode server orchestration

### Recommended layering after the refactor

Use four distinct layers:

1. filesystem layer
   - directories
   - files
   - revisions

2. runtime layer
   - manifest
   - preview imports
   - play route

3. authoring layer
   - tree nodes
   - inspector sections
   - node-to-file mapping

4. orchestration layer
   - OpenCode
   - validation
   - restore points
   - UI route state

This is cleaner than the current mixed state where builder modules carry parts
of authoring, storage, and UI concerns at once.

---

## Relationship To Planning And OpenCode

This refactor also changes how the other builder research threads should be
interpreted.

### Planner direction

The planning note in `dev/builder-intent-to-module-research.md` is still the
right early experiment.

But after the tree refactor, the long-term target should no longer be only:

- intent -> module

It should become:

- intent -> authoring node

That is a better fit because users think in concepts like:

- terrain shape
- sky sun
- atmosphere fog
- landing zone objects

not in module ids.

The module can remain a useful implementation boundary underneath.

### OpenCode direction

The OpenCode-native refactor note is also compatible with this document.

The clean split is:

- authoring tree = what the user selected
- OpenCode session model = how the work is executed and tracked

This avoids overloading the tree with workflow state and avoids overloading
OpenCode with editor navigation concerns.

The practical rule should become:

- tree owns node metadata and routing hints
- OpenCode owns execution, sessions, tools, skills, and diagnostics substrate

The tree should therefore become the canonical place to derive:

- primary write scope
- read-only reference scope
- recommended skills
- allowed agent profile
- validation expectations

That separation is one of the strongest reasons to proceed with the tree
refactor now.

---

## Why This Is Still KISS

At first glance a tree looks like a big change. In this repo it is actually a
moderate one, because the semantic ownership is already there.

The current repository already answers:

- what the main layers are
- which file owns which concern
- which module should be visible in the builder
- which files are advanced
- how OpenCode should be scoped

So the tree is not inventing a new domain model from scratch.
It is mostly giving the existing domain model a better editor shape.

That is why I do **not** recommend:

- a raw scene graph editor
- a fully free Three.js object tree
- a multi-file AI edit system in the same refactor
- runtime scene introspection as the primary model

Those would be larger jumps than necessary.

---

## Risks

## Risk 1: Tree becomes a fake filesystem browser

If the tree just mirrors files under prettier labels, it will not be worth the
refactor.

Mitigation:

- keep nodes semantic
- keep node labels product-facing
- allow many nodes to map to one file

## Risk 2: Tree becomes too much like a free DCC editor

If the left pane becomes a raw `Scene > Group > Mesh > Material` browser, the
product loses its template-first character.

Mitigation:

- semantic tree first
- raw runtime scene tree only later and read-only if needed

## Risk 3: Inspector becomes disconnected from code reality

If controls are hand-maintained separately from source ownership, drift will
grow quickly.

Mitigation:

- derive inspector data from canonical module or node metadata
- keep one owner per visible concept

## Risk 4: Refactor breaks OpenCode productivity

If node selection no longer maps clearly to a single file, the current bounded
OpenCode flow gets weaker.

Mitigation:

- keep one primary folder scope per node
- allow reference files only as read context
- keep focused-edit scope narrow by default
- let skills be selected from node semantics rather than raw extension checks

---

## Concrete Recommendation For This Repo

If I were implementing the refactor here, I would do this:

### 1. Add a new authoring schema and tree projection

Suggested file:

- `src/lib/experiences/authoring-schema.ts`
- `src/lib/experiences/authoring-tree.ts`

These files should define:

- allowed node kinds
- hierarchy rules
- folder naming rules
- visibility
- tree projection from real folders
- node metadata for OpenCode routing

That metadata should likely include:

- `nodeKind`
- `folderPath`
- `entryFiles`
- `referenceFiles`
- `recommendedSkills`
- `allowedAgents`
- `expectedLsp`
- `validationProfile`
- `previewDebugAffordances`

### 2. Change builder route selection to node-first

The route should read:

- `experience`
- `node`

with the selected node resolving to a real folder-backed scope.

### 3. Add a left-pane tree component

Suggested component:

- `src/lib/components/builder/builder-authoring-tree.svelte`

### 4. Replace the current rail as the primary navigation

The current rail grouping can still inform ordering, but it should no longer be
the main editor navigation metaphor.

### 5. Build a real properties panel

Suggested server adapter direction:

- evolve `listExperienceBuilderModuleParameters()` into node-based inspector
  data

### 6. Keep the existing code editor component

Do not replace the existing `CodeEditor` setup.

The code editor is already one of the product advantages over the upstream
Three.js editor.

### 7. Keep OpenCode as the action engine

The current OpenCode path is a strength, not a limitation.

The editor should expose OpenCode more naturally through the selected node, but
not replace it with a secondary plugin model.

That includes one strong non-goal:

- no app-owned prompt injection or context assembly system that duplicates
  native OpenCode rules, skills, or instructions

### 8. Prepare the preview runtime for WebGPU-only boot

Suggested module direction:

- `src/lib/experiences/preview-renderer.ts`
- `src/lib/experiences/preview-host.ts`

This should happen as an internal refactor first, while keeping the preview
route and iframe integration stable.

### 9. Add a shell-preview bridge before attempting deeper live editing

Do not jump directly from iframe preview to shared runtime state.

Add the serialized bridge first and use it to expose:

- preview state
- renderer mode
- reset and reload actions
- later, lightweight selection or focus helpers

---

## What Should Not Happen In This Refactor

- no attempt to clone the full Three.js editor architecture
- no raw free scene graph as the main authoring model
- no broad multi-file AI sessions by default
- no replacement of the preview runtime boundary
- no parallel second template system
- no tree model that ignores file-type growth such as shaders, assets, or
  richer rendering files

The tree refactor is already significant enough.

---

## Final Assessment

My assessment based on the current repository is:

- the tree structure is a good idea
- it is cleaner than the current flat module rail as the primary editor model
- it does **not** require throwing away the entire current architecture
- it **does** require introducing a new canonical authoring layer

That distinction is important.

The best version of this refactor is:

- **new editor model**
- **same template ownership**
- **same preview boundary**
- **same OpenCode core**
- **same code editor**
- **new preview host internals**
- **WebGPU-only renderer path**
- **bridge between shell and runtime**
- **incremental migration of inspector data**

So yes, the tree changes the current data model in product terms.
But the repository is already structured in a way that makes this change
manageable and worth doing.

The current builder is a good MVP.
The tree-based editor is the right next step.
