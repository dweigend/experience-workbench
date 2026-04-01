# Refactor Workflow

## Purpose

This document defines how agents should execute the refactor work in a resumable way.
It exists to reduce coordination loss when sessions are interrupted by API failures, runtime problems, or context resets.

Use this file together with:

- `Plan.md`
- `Checklist.md`

The refactor also has hard quality gates now:

- Biome linting
- Svelte type and compile checks
- Vitest unit tests
- Playwright browser smoke tests
- Playwright screenshot comparisons for visual work

## Session Start Protocol

Every new session starts with the same sequence:

1. Read `Plan.md` for architecture direction.
2. Read `Checklist.md` for current progress.
3. Read this file for execution rules and last known session notes.
4. Read the owner document for the assigned workstream.
5. Inspect git status before making changes.
6. Resume from the first unchecked or active task.
7. Identify the minimum quality loop needed for the current block:
   - small logic/docs block: lint plus targeted checks
   - feature/refactor block: lint, check, unit tests
   - UI block: lint, check, unit tests, browser tests, screenshot comparison

## Standard Execution Loop

For every work block:

1. Confirm the assigned stream and target task.
2. Read the relevant repo files first.
3. Read the relevant `dev/*.md` files second.
4. Run the mandatory ground-truth research pipeline:
   - Context7 first
   - official docs second
   - Perplexity and web search third
   - GitHub upstream code, issues, discussions, or examples when needed
5. Capture the external ground-truth sources and best-practice takeaways in the target artifact.
6. Write or update the target artifact.
7. Run the smallest valid quality loop for the change:
   - `bun run lint`
   - `bun run check`
   - `bun run test`
   - `bun run test:e2e`
   depending on scope
8. For visual tasks, compare the implemented UI against the expected screenshot baseline.
9. Treat screenshot mismatch as a failed task, not as a soft warning.
10. Validate the artifact locally where possible.
11. Update `Checklist.md`.
12. If the work is stable, create a git checkpoint commit.

## Quality Gates

Use these commands as the standard gates:

- `bun run lint`
  Biome linting and structural checks
- `bun run check`
  SvelteKit sync plus `svelte-check`
- `bun run test`
  Vitest unit tests
- `bun run test:e2e`
  Playwright browser smoke and visual tests
- `bun run test:e2e:update`
  Refresh screenshot baselines intentionally
- `bun run validate:fast`
  Lint + check + unit tests
- `bun run validate`
  Full gate including browser and screenshot tests

### Breakpoint Strategy

Use a stepwise loop so breakpoints are found early:

1. after small edits: `bun run lint`
2. after a stable logic/UI block: `bun run check`
3. after behavior changes: `bun run test`
4. after UI changes: `bun run test:e2e`
5. before a milestone commit or GitHub checkpoint: `bun run validate`

Do not postpone all validation to the end of a long session.

## Mandatory Ground-Truth Pipeline

Every substantial decision must be grounded in current external sources, not only in local repo notes.

Required source order:

1. Context7
   Preferred first step for current library and framework documentation lookup.
2. Official documentation
   Primary authority for product contracts and documented behavior.
3. Perplexity and web search
   Used for best-practice discovery, ecosystem context, migration notes, and missing references.
4. GitHub
   Used for upstream implementation reality, source-level confirmation, issues, discussions, and examples when docs are incomplete.

This requirement applies especially to:

- OpenCode
- Three.js
- WebGPU
- Svelte and SvelteKit
- shadcn-svelte
- Bits UI
- any newly introduced dependency

## Research Output Requirement

Before marking a checklist item complete, the responsible agent must have recorded:

- local repo files that were read
- external ground-truth sources that were checked
- best-practice conclusions that affect the decision
- any mismatch between current repo behavior and library guidance

For UI-facing work, completion additionally requires:

- a passing Playwright screenshot comparison for the affected UI surface
- or an intentional snapshot update followed by a passing rerun

## Completion Rules For Sub-Agents

A sub-agent is not done when it has only produced text.
A sub-agent is done when it has:

- completed its assigned artifact or work block
- completed the mandatory ground-truth research pass
- passed the required quality gates for the scope of work
- updated `Checklist.md`
- added any useful resume note to this file
- left the repo in a stable state for the next session

## Interruption Recovery Protocol

If a session breaks unexpectedly:

1. Start a new session.
2. Read `Plan.md`, `Checklist.md`, and this file.
3. Run `git status`.
4. Identify the last completed checkpoint commit.
5. Resume from the first unchecked item in `Checklist.md`.
6. If partial local work exists, reconcile it before continuing.

If the interruption happened before a checkpoint commit:

- inspect local uncommitted changes
- compare them against the checklist state
- either finish the partial block or roll it into a clean new block

## Checkpoint And Commit Policy

Because interruptions are expected, use frequent stable checkpoints.

### Local Git Checkpoints

Create a local commit when:

- a checklist block is completed
- a new planning document is completed
- a major revision to an owner document is completed
- a session is ending and the current state is coherent

Do not wait for a giant batch of work before committing.

### Suggested Cadence

Minimum:

- one checkpoint commit per completed checklist block

Recommended:

- one checkpoint commit every 45 to 90 minutes during active work, if the state is stable

### GitHub Push Checkpoints

Push to GitHub when:

- a meaningful session milestone is complete
- the local branch contains several stable checkpoint commits
- work should be preserved against local environment failure

If the API or local environment is unstable, push earlier rather than later.

### Commit Style

Use small, descriptive English commit messages.
Prefer milestone-oriented commits over giant mixed commits.

Examples:

- `docs: add refactor plan package baseline`
- `docs: define experience tree owner brief`
- `docs: add resumable refactor workflow and checklist`
- `test: add browser smoke and visual regression setup`

## Branching Guidance

Use one dedicated refactor-planning branch until the planning package is stable.
After that, implementation branches can split by workstream.

If a branch already exists, keep using it unless there is a clear reason to split.

## Resume Notes Template

When ending a session with partial work, append a short note here using this format:

```text
Date:
Workstream:
Completed:
Next:
Blockers:
Git state:
```

Keep notes short and factual.

## Current Session Notes

Date: 2026-04-01
Workstream: planning package bootstrap
Completed: created the main refactor-plan documents, the mockup briefing, the checklist, this workflow doc, and the mandatory research pipeline rules
Next: deepen the tree contract and OpenCode contract into more implementation-ready detail with Context7-first and docs-grounded best-practice research on every stream
Blockers: none in the docs package itself; future work still depends on continued architecture refinement
Git state: update checklist before the next stable checkpoint commit
