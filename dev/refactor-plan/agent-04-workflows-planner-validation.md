# Agent 04: Workflows, Planner, And Validation

## Mission

Define the new node-first workflow model for the editor.
This agent owns how user intent becomes bounded execution, review, validation, and rollback.

## Deliverables

- intent routing model
- targeted edit mode
- workflow mode for broader changes
- bounded multi-node or multi-file execution rules
- validation pipeline
- rollback and review model

## In Scope

- planner behavior
- execution scope definition
- validation stages
- runtime-aware preview checks
- review and revert boundaries
- workflow visibility requirements

## Out Of Scope

- final filesystem schema
- final settings IA
- detailed shell component layout

## Read First

- `dev/builder-intent-to-module-research.md`
- `dev/opencode-native-builder-refactor.md`
- `dev/opencode-first-infrastructure-concept.md`
- `src/lib/opencode/builder-intent-planner.ts`
- `src/lib/opencode/builder-v1-run.server.ts`
- `src/lib/opencode/builder-v1-validation.server.ts`
- `src/routes/builder/lab/+page.server.ts`
- `src/routes/builder/+page.server.ts`

## Ground Truth Sources

Primary:

- OpenCode docs and SDK docs
- current planner-lab implementation
- current builder-v1 validation and rollback behavior

Use official OpenCode docs for session and execution primitives before proposing custom workflow entities.

## Current Repo State

Today the repo has:

- a planner lab for intent-to-module classification
- a strict single-file builder edit flow
- validation after edits
- rollback support for failed edits

This is a useful baseline, but still too builder-v1 shaped and too file/module centric.

## Locked Decisions

1. Planning happens before broader execution scope expands.
2. The target unit is a semantic node, not a flat builder module.
3. OpenCode-native sessions and child sessions should back broader workflow behavior.
4. Deterministic validation remains app-owned.
5. Runtime-aware preview validation is required, not optional.

## Required Output

The resulting design must define:

- how prompts are classified
- when work can remain node-scoped
- when a broader workflow mode is required
- how allowed scope is made explicit before execution
- how validation is staged:
  - static
  - runtime
  - review
- how rollback works at node and workflow levels

## Work Packages

1. Baseline audit
   Capture exactly what current builder-v1 and planner-lab do well.
2. Intent routing redesign
   Replace module-first language with node-first routing.
3. Execution modes
   Define targeted edit mode and workflow mode.
4. Validation pipeline
   Define static, runtime, and review-stage checks.
5. Review and recovery
   Define diff, revert, and approval boundaries.

## Quality Gates

Implementation work in this stream should normally require:

- `bun run lint`
- `bun run check`
- `bun run test`

If workflow state affects visible UI or review surfaces, also require:

- `bun run test:e2e`

## Handoffs

Send outputs to:

- `agent-05-ui-shell-and-settings.md`
  Needs workflow surfaces and state visibility rules
- `agent-06-migration-backlog-and-issues.md`
  Needs migration from builder-v1 workflows

Requires inputs from:

- `agent-01-experience-tree.md`
- `agent-02-opencode-core.md`

## Risks To Validate

- letting execution widen before scope is explicit
- preserving module-first language after the tree shift
- keeping validation too coarse or too late
- making workflow state invisible until failure

## Acceptance Criteria

- the new workflow model is node-first
- targeted edit mode and workflow mode are clearly distinct
- broader execution requires explicit scope and review
- validation includes preview/runtime integrity
- rollback and review boundaries are explicit and implementable
- the stream defines which quality gates apply to each execution mode

## GitHub Issues

Directly owns the refactor interpretation of:

- `#9`
- `#10`
- `#11`

Also supports the user-feedback requirements behind `#2`.
