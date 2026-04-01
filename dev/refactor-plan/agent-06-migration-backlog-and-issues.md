# Agent 06: Migration, Backlog, And Issues

## Mission

Define the migration and cutover plan from the current system to the new authoring workspace.
This agent owns the legacy replacement strategy, deletion boundaries, and issue resolution mapping.

## Deliverables

- migration phases
- cutover strategy
- delete/replace/keep matrix
- issue resolution plan
- legacy builder demotion and removal notes

## In Scope

- migration sequencing
- cutover shape
- legacy route handling
- replacement notes for current builder-v1 surfaces
- issue closure and successor tracking

## Out Of Scope

- final target implementation details for every subsystem
- detailed UI mockups
- low-level OpenCode SDK code design

## Read First

- `03-issue-ledger.md`
- `src/routes/builder/*`
- `src/routes/opencode/*`
- `src/lib/components/builder/*`
- `src/lib/components/opencode/*`
- `src/lib/experiences/builder.server.ts`
- `src/lib/opencode/builder-v1-*`

## Ground Truth Sources

Internal:

- current routes and components
- issue ledger
- all owner documents in this plan package

External:

- GitHub issue tracker for final closure notes and successor issue strategy

## Current Repo State

Today the repo still has:

- `/builder` as the main authoring route
- `/builder/lab` as planner experiment route
- `/opencode` as settings
- `/opencode/experience` as a separate file-edit surface

This structure is no longer the desired product model.

## Locked Decisions

1. The old `/builder` route is hard-replaced in the target architecture.
2. A long-lived hybrid mode is not the target.
3. Good current knowledge is preserved, but legacy surface definitions are not preserved for their own sake.
4. GitHub issues should be resolved through explicit replacement logic, not left dangling under obsolete vocabulary.

## Required Output

The resulting design must define:

- migration phases
- when the new workspace becomes the primary entry point
- which legacy routes become:
  - removed
  - redirected
  - temporarily bridged
- which builder-v1 helpers remain as transitional infrastructure and which are retired
- how issue outcomes are communicated

## Delete, Replace, Keep Matrix

The migration design must classify current surfaces into:

- keep and adapt
- keep temporarily as bridge
- replace completely
- delete after cutover

Priority candidates:

- replace completely
  - current builder route model
  - current capability rail concept
- keep and adapt
  - workspace shell
  - preview framing
  - design tokens
  - local OpenCode runtime pattern
- keep temporarily as bridge
  - planner-lab learnings
  - selected builder-v1 validation pieces if still useful during transition

## Work Packages

1. Baseline inventory
   Map routes, surfaces, modules, and helper layers that are currently central.
2. Transitional bridge analysis
   Decide what must survive short term to reduce migration risk.
3. Cutover sequencing
   Define the order of replacement and retirement.
4. Issue resolution mapping
   Define how each issue closes, migrates, or spawns a successor.
5. Cleanup boundaries
   Define what can be deleted once the new workspace is live.

## Quality Gates

Implementation work in this stream must verify that migration does not silently break the product.

Minimum gates:

- `bun run lint`
- `bun run check`
- `bun run test`
- `bun run test:e2e`

Use `bun run validate` before milestone cutovers, route replacement, or legacy deletion checkpoints.

## Handoffs

Requires inputs from every other owner document.

Feeds:

- implementation sequencing
- GitHub issue management
- final cleanup and deletion work

## Risks To Validate

- accidental long-term hybrid state
- preserving builder-v1 concepts that should disappear
- deleting useful infrastructure too early
- leaving issue tracker language inconsistent with the new architecture

## Acceptance Criteria

- the migration phases are clear and ordered
- every major legacy surface has a disposition
- the cutover does not rely on indefinite parallel systems
- GitHub issue outcomes are explicit
- the plan makes it obvious what can be removed after cutover
- migration milestones are tied to explicit quality gates before closure

## GitHub Issues

This workstream owns the final handling of:

- `#3`
- `#4`
- `#7`

And coordinates closure or reframing notes for:

- `#1`
- `#2`
- `#5`
- `#6`
- `#8`
- `#9`
- `#10`
- `#11`
