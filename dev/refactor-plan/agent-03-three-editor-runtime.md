# Agent 03: Three Editor And Runtime

## Mission

Define how the new workspace integrates Three.js editor concepts and runtime behavior without turning the product into a free-form general Three.js scene editor.

## Deliverables

- editor integration model
- viewport and selection contract
- inspector and outliner relationship to the semantic authoring tree
- preview/runtime boundary rules
- WebGPU direction and implications

## In Scope

- selection model
- viewport role
- inspector role
- outliner/tree relationship
- editor-inspired commands and interactions
- preview/runtime boundaries

## Out Of Scope

- full UI IA
- OpenCode settings
- filesystem scaffolding details
- detailed workflow state machine

## Read First

- `dev/tree-based-builder-editor-refactor.md`
- `dev/opencode-native-builder-refactor.md`
- `src/lib/experiences/runtime.ts`
- `src/routes/play/[id]/+page.ts`
- `src/routes/play/[id]/+page.svelte`
- `src/lib/components/builder/builder-preview-pane.svelte`
- `src/lib/components/code-editor/code-editor.svelte`

## Ground Truth Sources

Primary:

- https://threejs.org/docs/
- https://threejs.org/manual/en/scenegraph.html
- https://threejs.org/docs/pages/WebGPURenderer.html
- https://github.com/mrdoob/three.js/wiki/Editor-Manual

Use the Three.js editor as a reference source for useful interaction concepts, not as a product spec to copy literally.

## Current Repo State

Today the repo has:

- a strong preview boundary
- live browser preview through `/play/[id]`
- builder preview iframe integration
- no embedded Three.js editor integration yet

The existing preview concept is worth keeping, but it is too disconnected from the future authoring workflow.

## Locked Decisions

1. The semantic authoring tree stays primary.
2. The Three.js editor is integrated in an assistive role.
3. The product does not become a raw scene-graph editor.
4. Preview isolation remains a hard requirement.
5. The runtime direction should remain compatible with the repo's WebGPU-oriented aspirations.

## Required Output

The resulting design must define:

- what the viewport is allowed to do
- how selected nodes map to viewport focus and overlays
- how inspector content is sourced
- which editor patterns are worth adopting:
  - selection
  - transform/focus
  - command framing
  - outliner/inspector relationships
- which editor patterns are explicitly out of scope

## Work Packages

1. Preview baseline audit
   Capture how the current preview boundary works and what must remain isolated.
2. Editor concept extraction
   Extract useful patterns from Three.js editor references without inheriting its entire product shape.
3. Bridge definition
   Define how semantic tree selection, viewport focus, and inspector state synchronize.
4. Runtime constraints
   Define WebGPU, preview, and renderer constraints that affect the editor.

## Quality Gates

Implementation work in this stream must use the full UI loop:

- `bun run lint`
- `bun run check`
- `bun run test`
- `bun run test:e2e`

When viewport or editor-facing UI changes land, screenshot comparison is mandatory.

## Handoffs

Send outputs to:

- `agent-05-ui-shell-and-settings.md`
  Needs viewport and inspector composition rules
- `agent-04-workflows-planner-validation.md`
  Needs preview validation touchpoints
- `agent-06-migration-backlog-and-issues.md`
  Needs legacy preview replacement notes

## Risks To Validate

- drifting into a free scene editor
- binding UI too tightly to runtime scene graph details
- breaking preview isolation
- under-specifying how selection maps across tree, viewport, and code

## Acceptance Criteria

- the viewport has a clear role inside the new workspace
- the semantic tree remains the main navigation model
- the inspector and selection model are coherent
- the new editor direction preserves preview isolation
- the document clearly states which Three.js editor ideas are reused and which are rejected
- the stream explicitly requires Playwright browser and screenshot gates for UI-visible changes

## GitHub Issues

Directly informs:

- `#9`
- `#10`
- `#11`

Indirectly informs the UI replacement work that currently sits behind builder-specific issues.
