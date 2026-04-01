# Agent 05: UI Shell And Settings

## Mission

Define the new workspace information architecture and UI shell for the refactor.
This agent owns how the new editor feels as a coherent product surface.

## Deliverables

- workspace IA
- route and surface model
- shell composition
- authoring tree, viewport, inspector, code, and workflow surface arrangement
- settings and navigation redesign
- reuse strategy for current UI foundations

## In Scope

- navigation model
- shell layout
- main editor composition
- settings IA
- status and utility surfaces
- reuse and retirement decisions for current UI components

## Out Of Scope

- exact implementation tasks per component
- final node schema
- OpenCode internals
- detailed Three.js runtime logic

## Read First

- `dev/DESIGN.md`
- `dev/BUILDER-WORKSPACE.md`
- `src/lib/components/workspace-shell.svelte`
- `src/lib/components/app-sidebar.svelte`
- `src/lib/navigation/workspace.ts`
- `src/lib/components/builder/*`
- `src/lib/components/opencode/*`
- `src/routes/builder/*`
- `src/routes/opencode/*`

## Ground Truth Sources

Internal:

- current workspace shell and design system
- builder and OpenCode surfaces

External:

- OpenCode docs for the concepts that must surface in the UI
- Three.js editor references for outliner/inspector/viewport inspiration

## Current Repo State

The repo already has:

- a stable sidebar/inset shell baseline
- a clear design-system reference
- builder, settings, and file-edit surfaces
- preview framing

But it also has:

- fragmented authoring surfaces
- builder-first IA
- old route naming that no longer matches the desired product story

## Locked Decisions

1. The new authoring workspace replaces the old builder route as the main editing surface.
2. The global shell and design tokens stay small and consistent.
3. The semantic tree, viewport, inspector, code, and workflow surfaces must feel like one workspace.
4. Settings should align with the new workspace language and user mental model.
5. The old builder rail is not the target model in new clothes.

## Required Output

The resulting design must define:

- route and page model
- workspace layout zones
- persistent vs contextual surfaces
- where session, problems, console, and review surfaces live
- how settings relate to the editor workspace
- which current components are reused, adapted, or retired

## Work Packages

1. Current surface audit
   Map the useful parts of the current shell, builder, and settings UI.
2. IA redesign
   Define the new top-level navigation and naming model.
3. Main workspace composition
   Define the persistent authoring surfaces.
4. Utility surfaces
   Define where validation, console, diff, and session activity live.
5. Settings redesign
   Define a clearer provider/model/runtime/settings flow.

## Quality Gates

This is a UI-first stream and therefore requires the full visual verification loop:

- `bun run lint`
- `bun run check`
- `bun run test`
- `bun run test:e2e`

For any completed UI task:

- the relevant Playwright screenshot must pass
- or the baseline must be intentionally updated and the rerun must pass

## Handoffs

Requires input from:

- `agent-01-experience-tree.md`
- `agent-02-opencode-core.md`
- `agent-03-three-editor-runtime.md`
- `agent-04-workflows-planner-validation.md`

Feeds into:

- `04-editor-views-and-elements.md`
- `agent-06-migration-backlog-and-issues.md`

## Risks To Validate

- recreating the old builder with renamed panels
- overcomplicating the shell with too many persistent panes
- keeping settings detached from real authoring needs
- inventing extra design-system primitives instead of reusing the existing ones

## Acceptance Criteria

- the new IA is coherent and simpler than the current split
- the workspace is clearly organized around tree, viewport, inspector, code, and workflow
- the design-system constraints from `dev/DESIGN.md` are preserved
- the settings surface becomes more intuitive and less fragile
- current useful UI foundations are reused intentionally, not accidentally
- completed UI work is explicitly tied to passing screenshot verification

## GitHub Issues

Directly absorbs or reframes:

- `#1`
- `#2`
- `#4`
- `#5`
- `#6`
- `#8`

Indirectly informs:

- `#3`
- `#7`
