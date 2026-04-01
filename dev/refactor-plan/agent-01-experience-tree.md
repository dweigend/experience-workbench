# Agent 01: Experience Tree

## Mission

Define the new tree-first experience architecture for the project.
This agent owns the filesystem contract for authoring and scaffolding.

## Deliverables

- target experience folder structure
- canonical node kinds and parent/child rules
- required vs optional nodes
- folder and file naming rules
- scaffold contract for new projects
- migration map from the current flat template layout

## In Scope

- experience directories
- file and folder semantics
- node ownership boundaries
- authoring-tree metadata requirements
- physical deletion rules for optional structure

## Out Of Scope

- OpenCode session behavior
- UI layout and component hierarchy
- editor bridge details
- implementation-specific Svelte route changes

## Read First

- `dev/tree-based-builder-editor-refactor.md`
- `dev/opencode-native-builder-refactor.md`
- `src/lib/experiences/builder.ts`
- `src/lib/experiences/discovery.server.ts`
- `src/lib/experiences/scaffold.server.ts`
- `src/lib/experiences/template/*`
- `src/lib/experiences/README.md`

## Ground Truth Sources

Internal:

- current experience template and lifecycle modules
- current builder metadata

External:

- https://threejs.org/manual/en/scenegraph.html
- https://threejs.org/docs/

Use external Three.js sources as conceptual grounding, not as a reason to clone the raw runtime scene graph.

## Current Repo State

Today the repo uses:

- one experience folder per project
- a flat file layout
- builder metadata that maps stable module IDs to single files
- scaffold logic that copies a flat template and rewrites `manifest.ts`

This gives the project real filesystem truth already, but the semantics are too flat for the target editor.

## Locked Decisions

1. The new experience model is folder-first and tree-first.
2. Files and folders are the canonical structure.
3. The authoring tree is derived from the filesystem plus a central allowed-structure contract.
4. There is no second per-experience tree-definition file as the primary source of truth.
5. Optional node removal must be represented physically in files/folders.
6. The target shape is semantic, not a raw runtime scene graph mirror.

## Required Output

The resulting design must define:

- root structure for an experience
- semantic top-level nodes
- collection nodes vs singleton nodes
- how nested nodes are represented physically
- which files are primary entry files for each node
- what metadata the app derives for each node

Minimum metadata contract:

- `nodeKind`
- `nodeId`
- `label`
- `folderPath`
- `primaryFile`
- `referenceFiles`
- `allowedChildren`
- `recommendedSkills`
- `allowedAgents`
- `validationProfile`

## Key Questions To Resolve

- Which current flat concerns become singleton folders?
- Which current flat concerns become collection folders?
- Where does shared world ownership live?
- How strict is the allowed-structure registry?
- How are optional nodes represented and deleted?
- How is the current flat template migrated into the new tree scaffold?

## Work Packages

1. Baseline mapping
   Map the current flat template and builder modules to candidate semantic nodes.
2. Target tree definition
   Define the top-level and nested node families.
3. Registry definition
   Define the allowed structure contract and node metadata model.
4. Scaffold definition
   Define how a new experience is created in the new tree shape.
5. Migration rules
   Define the flat-to-tree migration and compatibility boundaries.

## Quality Gates

Minimum gates for implementation work in this stream:

- `bun run lint`
- `bun run check`
- `bun run test`

When this stream changes UI-facing tree surfaces, also require:

- `bun run test:e2e`

## Handoffs

Send outputs to:

- `agent-03-three-editor-runtime.md`
  Needs selection and hierarchy shape
- `agent-04-workflows-planner-validation.md`
  Needs node-scoped execution boundaries
- `agent-05-ui-shell-and-settings.md`
  Needs tree and node detail information
- `agent-06-migration-backlog-and-issues.md`
  Needs migration plan and legacy replacement notes

## Risks To Validate

- overfitting to a visual editor instead of the filesystem contract
- creating a structure too close to the raw runtime scene graph
- keeping legacy file names for convenience when they no longer fit the target model
- allowing too much structural freedom for agents and users

## Acceptance Criteria

- the new tree can be derived from files and folders
- the structure is strict enough to support scaffolding, validation, and prompts
- node selection can map cleanly to scope and references
- optional nodes can be deleted physically without hidden editor metadata
- the migration from the current flat template is understandable and bounded
- the relevant lint, check, and test gates are defined for future implementation work

## GitHub Issues

Indirectly supports:

- `#9`
- `#10`
- `#11`

But this workstream also creates new architecture ground that is not yet represented in the current issue tracker.
