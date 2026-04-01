# Refactor Checklist

## Purpose

This is the central progress tracker for the refactor.
Every sub-agent and every resumed session must use this file to understand project state quickly.

Rules:

- mark work complete only when the stated acceptance point is actually satisfied
- if work starts but is not finished, add a short note in `Workflow.md` before ending the session
- when a block is completed, update this checklist before the next checkpoint commit
- for UI work, do not mark a task complete if the screenshot comparison still fails

## How To Use

At session start:

1. Read `Plan.md`
2. Read `Workflow.md`
3. Read this checklist
4. Resume from the first active or unchecked item in the assigned stream
5. Run the mandatory ground-truth research pipeline for the current work block

At session end:

1. Update this checklist
2. Update `Workflow.md` session notes if anything is blocked or partially complete
3. Make a git checkpoint if the work is in a stable state
4. Confirm the completed block is grounded in Context7, official docs, search, and GitHub where relevant
5. Confirm the required quality gate passed for the scope of work

## Planning Package

- [x] Create `Plan.md`
- [x] Create `01-current-state-baseline.md`
- [x] Create `02-research-protocol.md`
- [x] Create `03-issue-ledger.md`
- [x] Create `04-editor-views-and-elements.md`
- [x] Create `agent-01-experience-tree.md`
- [x] Create `agent-02-opencode-core.md`
- [x] Create `agent-03-three-editor-runtime.md`
- [x] Create `agent-04-workflows-planner-validation.md`
- [x] Create `agent-05-ui-shell-and-settings.md`
- [x] Create `agent-06-migration-backlog-and-issues.md`
- [x] Create `Checklist.md`
- [x] Create `Workflow.md`

## Quality Infrastructure

- [x] Add Biome lint scripts
- [x] Add Vitest setup
- [x] Add Playwright setup
- [x] Install browser binaries for Playwright
- [x] Add unit test baseline
- [x] Add browser smoke test baseline
- [x] Add committed visual snapshot baselines
- [x] Confirm `bun run validate` passes

## Session 1: Baseline And Locked Decisions

- [x] Capture live repo baseline
- [x] Lock tree-first, OpenCode-first, assistive-editor, and hard builder replacement
- [x] Record current route, UI, OpenCode, and experience architecture boundaries
- [x] Record current issue baseline and no-active-PR state

## Session 2: Experience Tree Contract

- [ ] Define top-level tree shape for an experience
- [ ] Define canonical node kinds
- [ ] Define singleton vs collection node families
- [ ] Define parent/child rules
- [ ] Define physical delete rules for optional nodes
- [ ] Define derived node metadata contract
- [ ] Define scaffold contract for the new tree shape
- [ ] Define migration map from flat template to tree template

## Session 3: OpenCode Core Contract

- [ ] Define OpenCode-native workflow truth
- [ ] Define project-local rules and skills strategy
- [ ] Define agent role set
- [ ] Define permission policy
- [ ] Define formatter and LSP policy
- [ ] Define MCP policy and scope limits
- [ ] Define session/event projection contract for the app

## Session 4: Three Editor And Runtime Contract

- [ ] Define assistive Three.js editor role
- [ ] Define semantic tree to viewport selection bridge
- [ ] Define inspector sourcing model
- [ ] Define preview/runtime isolation rules
- [ ] Define WebGPU direction and constraints
- [ ] Define explicit non-goals for editor integration

## Session 5: Workflow, Validation, And Review Contract

- [ ] Define intent routing flow
- [ ] Define targeted edit mode
- [ ] Define workflow mode
- [ ] Define bounded multi-node execution rules
- [ ] Define static validation stage
- [ ] Define runtime/preview validation stage
- [ ] Define review and diff stage
- [ ] Define rollback and recovery behavior

## Session 6: UI Shell And Settings Contract

- [ ] Define top-level workspace IA
- [ ] Define main editor layout zones
- [ ] Define utility surfaces: problems, console, diff, activity
- [ ] Define settings IA and navigation naming
- [ ] Define reusable UI foundations from the current repo
- [ ] Define legacy builder patterns that are retired

## Session 7: Mockups And View Inventory

- [ ] Complete the main view inventory
- [ ] Complete recurring UI element inventory
- [ ] Define required states and transitions
- [ ] Define responsive behavior rules
- [ ] Define visual guardrails for mockup work
- [ ] Confirm mockup brief is sufficient for wireframes

## Session 8: Migration And Cutover

- [ ] Define keep/adapt list
- [ ] Define temporary bridge list
- [ ] Define replace list
- [ ] Define delete-after-cutover list
- [ ] Define route cutover strategy
- [ ] Define builder-v1 retirement plan
- [ ] Define issue closure and replacement notes

## Implementation Readiness

- [ ] Confirm every stream has a decision-complete owner document
- [ ] Confirm every open issue is mapped
- [ ] Confirm interruption recovery works using `Plan.md`, `Workflow.md`, and `Checklist.md`
- [ ] Confirm every stream uses the mandatory ground-truth research pipeline
- [ ] Confirm quality gates are part of every active workstream
- [ ] Confirm screenshot matching is enforced for UI completion
- [ ] Confirm the package is ready for a lead agent to delegate implementation work

## Current Notes

- The planning package exists.
- The next major progress checkpoint is to refine the tree contract and the OpenCode contract into implementation-ready detail.
- Quality infrastructure is active: `lint`, `check`, `test`, `test:e2e`, and `validate` all run successfully.
- Visual regression baselines exist for the catalog page and the builder workspace shell.
- Current Biome output still reports non-blocking warnings and infos in legacy repo code, but the lint gate passes.
