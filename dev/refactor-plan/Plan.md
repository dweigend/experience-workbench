# Experience Workbench Refactor Plan

## Purpose

This folder is the primary planning package for the large-scale Experience Workbench refactor.
It replaces the current scattered research notes with one execution-ready document set that a
lead agent can use to coordinate specialized sub-agents.

The plan package is intentionally:

- code-based first
- docs first
- Context7 first for external documentation lookup
- official-library-ground-truth first
- best-practice aware through search and upstream review
- issue-aware
- migration-aware

It is written for a radical internal rebuild, not for a compatibility-first incremental cleanup.

## Locked Decisions

These decisions are fixed for the planning package unless a future architecture decision explicitly
replaces them.

1. The new experience model is tree-first, folder-first, and files-as-truth.
2. The current flat module/file builder model is a baseline only, not the target architecture.
3. OpenCode is the primary execution, session, agent, and context substrate.
4. The app remains responsible for shell UX, tree projection, preview isolation, and deterministic validation.
5. The Three.js editor is integrated in an assistive role, not as a fully free-form scene editor.
6. The legacy `/builder` route is hard-replaced by the new authoring workspace.
7. Existing UI, shell, preview, and design-system knowledge is preserved where it still fits the new model.

## Why This Refactor Exists

The current system has strong foundations:

- an explicit experience scaffold and catalog flow
- a shell-safe preview boundary
- a local singleton OpenCode runtime
- a working prompt-edit loop
- a reusable design system and workspace shell

But the current system is still fundamentally shaped around:

- flat module files such as `terrain.ts`, `sky.ts`, and `materials.ts`
- a builder rail that assumes the edit target is already known
- app-native workflow abstractions where OpenCode should become the source of truth
- a split between settings, file editing, and builder authoring that no longer matches the target product

The refactor moves the project to a new center of gravity:

- semantic authoring tree
- folder-derived ownership
- OpenCode-native execution and workflow state
- assistive Three.js editor integration
- agentic planning and bounded execution
- a rebuilt workspace UI

## Current Baseline

The current codebase centers on these repo areas:

- `src/lib/experiences/*`
  Catalog, scaffold, discovery, runtime-safe loading, and builder metadata
- `src/lib/opencode/*`
  Local runtime startup, auth, settings, prompt execution, builder-v1 orchestration
- `src/routes/builder/*`
  Current builder route and planner lab
- `src/routes/opencode/*`
  Settings workspace plus a separate prompt-driven file editor
- `src/lib/components/builder/*`
  Existing builder UI surfaces
- `src/lib/components/opencode/*`
  Existing settings and file-edit surfaces
- `src/lib/components/workspace-shell.svelte`
  Shared workspace shell baseline

The detailed baseline is captured in `01-current-state-baseline.md`.
Operational progress and resume state are tracked in `Checklist.md` and `Workflow.md`.

## Refactor Sessions

These sessions are the execution order for the planning work and later the implementation kickoff.

1. Baseline synthesis
   Capture the current architecture, reuse opportunities, and hard constraints from the live repo.
2. Target-shape lock
   Confirm tree-first, OpenCode-first, assistive-editor, and hard builder replacement.
3. Experience tree contract
   Define node kinds, folder rules, ownership, scaffold contract, and filesystem truth.
4. OpenCode contract
   Define sessions, events, agents, skills, config, rules, permissions, LSP, formatter, and MCP policy.
5. Editor and runtime contract
   Define selection, viewport, inspector, preview, editor bridge, and runtime boundaries.
6. Workflow and validation contract
   Define intent routing, node-scoped edits, workflow mode, validation, rollback, and review flows.
7. UI and settings contract
   Define the new authoring workspace, information architecture, and design constraints.
8. Mockup briefing finalization
   Build the complete view-and-element inventory for design exploration.
9. Migration and issue closure
   Define cutover sequence, legacy deletion boundaries, and GitHub issue outcomes.

## Workstreams And Ownership

The folder contains one owner document per major workstream.

- `agent-01-experience-tree.md`
  New experience tree, node schema, scaffold rules, and migration model
- `agent-02-opencode-core.md`
  OpenCode-native infrastructure, agents, events, skills, and runtime contract
- `agent-03-three-editor-runtime.md`
  Assistive Three.js editor integration and runtime/preview boundaries
- `agent-04-workflows-planner-validation.md`
  Planning, execution, validation, rollback, and review flows
- `agent-05-ui-shell-and-settings.md`
  New workspace IA, shell, views, settings, and reusable UI primitives
- `agent-06-migration-backlog-and-issues.md`
  Migration sequencing, legacy teardown, and issue handling

## Dependencies

The workstreams are related but not symmetrical.

- `agent-01-experience-tree.md` is upstream of UI, workflow, and migration.
- `agent-02-opencode-core.md` is upstream of workflow, validation, and status surfaces.
- `agent-03-three-editor-runtime.md` depends on the tree contract and informs the UI contract.
- `agent-04-workflows-planner-validation.md` depends on the tree and OpenCode contracts.
- `agent-05-ui-shell-and-settings.md` depends on the tree, OpenCode, and editor/runtime contracts.
- `agent-06-migration-backlog-and-issues.md` depends on every other track.

## Handoff Rules

Every agent working from this package must follow these rules:

1. Read the relevant local repo files first.
2. Read the relevant existing `dev/*.md` files second.
3. Use Context7 first when available.
4. If Context7 is incomplete or unavailable, use official docs next.
5. Use web search, upstream GitHub, and issue history only after official docs.
6. Treat repo code and official library docs as the primary ground truth.
7. Record findings in four buckets:
   - facts
   - decisions
   - open questions
   - risks
8. Do not invent parallel canonical models unless the workstream explicitly justifies one.
9. Do not preserve legacy builder abstractions by default.
10. Prefer clear ownership boundaries over permissive flexibility.
11. At the start of every new session, read `Plan.md`, `Workflow.md`, and `Checklist.md`.
12. At the end of every completed work block, update `Checklist.md`.
13. Before ending a stable work block, follow the checkpoint and commit rules from `Workflow.md`.
14. Use the mandatory research pipeline: Context7 first, official docs second, Perplexity/web search third, GitHub upstream when needed.
15. Anchor substantial decisions in live library and framework ground truth, not only in repo-local notes.
16. Run the required quality gates for the scope of work before closing a work block.
17. Treat screenshot mismatch as a failed UI task, not as a soft warning.

## Quality And Verification

The refactor is not documentation-only anymore. It now has a concrete verification contract that all implementation workstreams must respect.

Standard commands:

- `bun run lint`
  Biome lint and structural checks
- `bun run check`
  SvelteKit sync and `svelte-check`
- `bun run test`
  Vitest unit tests
- `bun run test:e2e`
  Playwright browser smoke tests and screenshot comparisons
- `bun run test:e2e:update`
  Intentional visual baseline refresh
- `bun run validate`
  Full validation loop

Required interpretation:

- small non-UI work must at least pass `lint`, `check`, and relevant tests
- UI work must additionally pass Playwright browser and screenshot checks
- a changed UI surface is not considered complete unless its screenshot comparison passes or its baseline was intentionally updated and then revalidated

This makes completion criteria falsifiable and resumable across interrupted sessions.

## Issue Integration

Open issues were reviewed on April 1, 2026. There are 11 open issues and no active PRs.

The key integration rules are:

- `#9`, `#10`, and `#11` are core refactor inputs, but they must be reframed from module-first to node-first.
- `#1`, `#2`, and `#4` become UI and workflow requirements for the new workspace.
- `#5`, `#6`, and `#8` are folded into the new settings and navigation architecture.
- `#3` becomes a post-cutover navigation task tied to the new authoring workspace.
- `#7` is post-refactor polish unless the new catalog work naturally absorbs it.

The detailed issue mapping is captured in `03-issue-ledger.md` and `agent-06-migration-backlog-and-issues.md`.

## Definition Of Done

The planning package is done when:

- every major refactor track has one owner document
- `Checklist.md` and `Workflow.md` make interruption recovery straightforward
- every owner document has clear mission, scope, inputs, outputs, and acceptance criteria
- every open GitHub issue is classified
- the package is sufficient for a lead agent to delegate immediately
- the mockup document can be used directly for wireframes and visual studies
- the quality gates and screenshot requirements are explicit for future implementation work
- locked decisions, migration boundaries, and known risks are explicit
- no implementer needs to guess the intended architecture direction

## Document Map

- `01-current-state-baseline.md`
  Live repo baseline
- `02-research-protocol.md`
  Mandatory research workflow
- `03-issue-ledger.md`
  Refactor-aware issue classification
- `04-editor-views-and-elements.md`
  Mockup briefing and UI inventory
- `Checklist.md`
  Central progress tracker for resumable execution
- `Workflow.md`
  Session workflow, checkpoint policy, and recovery protocol
- `agent-01-experience-tree.md`
  Experience structure owner doc
- `agent-02-opencode-core.md`
  OpenCode core owner doc
- `agent-03-three-editor-runtime.md`
  Editor/runtime owner doc
- `agent-04-workflows-planner-validation.md`
  Workflow/validation owner doc
- `agent-05-ui-shell-and-settings.md`
  UI/settings owner doc
- `agent-06-migration-backlog-and-issues.md`
  Migration/issues owner doc

## Ground Truth Sources

Internal:

- `dev/tree-based-builder-editor-refactor.md`
- `dev/opencode-native-builder-refactor.md`
- `dev/opencode-first-infrastructure-concept.md`
- `dev/builder-intent-to-module-research.md`
- `dev/BUILDER-WORKSPACE.md`
- `dev/DESIGN.md`

External:

- https://opencode.ai/
- https://opencode.ai/docs/
- https://opencode.ai/docs/sdk/
- https://github.com/anomalyco/opencode
- https://threejs.org/docs/
- https://threejs.org/manual/en/scenegraph.html
- https://threejs.org/docs/pages/WebGPURenderer.html
- https://github.com/mrdoob/three.js/wiki/Editor-Manual
