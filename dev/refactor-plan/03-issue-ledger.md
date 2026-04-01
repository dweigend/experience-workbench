# Refactor Issue Ledger

## Purpose

This ledger maps the current open GitHub issues into the refactor structure.
It prevents tactical current-state issues from getting lost while also preventing the refactor from
being constrained by the old builder shape.

Reviewed against the repo issue tracker on April 1, 2026.

## Classification Labels

- `carry into refactor`
  The issue represents a real target-state requirement and should be absorbed directly.
- `subsume into larger track`
  The issue is valid, but it should not be implemented as a standalone isolated task.
- `close after replacement`
  The issue targets a surface that will disappear or be replaced by the refactor.
- `post-refactor follow-up`
  The issue may still matter later, but it should not drive the core architecture.

## Issue Mapping

| Issue | Current title | Refactor stream | Classification | Notes |
| --- | --- | --- | --- | --- |
| #1 | Builder UI: Reduce interface clutter and remove low-value explanatory text | UI shell and editor IA | subsume into larger track | Valid requirement, but tied to the old builder surface. |
| #2 | Builder UI: Show visible loading state while actions are running | Workflow status and session UX | carry into refactor | Becomes generic run/task/session feedback across the new workspace. |
| #3 | Catalog: Add direct Edit action to open an experience in Builder | Navigation and cutover | close after replacement | Reframe as entry into the new authoring workspace. |
| #4 | Builder: Do not auto-open the first experience on app start | Project selection flow | subsume into larger track | Reframe as no implicit project selection in the new workspace. |
| #5 | Settings: Rework tab structure and information architecture for Overview and Builder | Settings IA | carry into refactor | Direct input into the new workspace/settings model. |
| #6 | Navigation: Rename OpenCode sidebar entry to Settings | Navigation naming | subsume into larger track | Should be resolved naturally in the new IA. |
| #7 | Catalog UI: Align play button with the Play column header | Catalog polish | post-refactor follow-up | Low priority unless catalog redesign absorbs it. |
| #8 | Settings: Tab switching stops working after interacting with a tab | Settings stability | carry into refactor | Useful as a concrete stability guardrail for the replacement settings UX. |
| #9 | Builder Infrastructure: Improve runtime validation so successful edits also reflect preview behavior | Validation pipeline | carry into refactor | Reframe from builder-only to runtime-aware editor loop validation. |
| #10 | Builder Architecture: Add intent-to-module planning for small-model workflows | Planning and intent routing | carry into refactor | Reframe from module-first to node-first intent routing. |
| #11 | Builder Architecture: Support coordinated multi-file edit plans within a bounded execution framework | Workflow orchestration | carry into refactor | Reframe from multi-file builder plans to bounded tree/workflow execution. |

## Refactor Stream View

### Experience Model

No existing open issue fully covers:

- tree-based experience structure
- folder-first ground truth
- node-kind registry
- scaffold contract migration

Action:

- create and track through `agent-01-experience-tree.md`

### OpenCode Core

No existing open issue fully covers:

- OpenCode-native workflow state
- sessions and child sessions as primary execution truth
- skills and rules policy
- formatter/LSP/MCP policy

Action:

- create and track through `agent-02-opencode-core.md`

### Three.js Editor And Runtime

No existing open issue fully covers:

- assistive editor integration
- viewport/selection/inspector bridge
- runtime/editor boundaries

Action:

- create and track through `agent-03-three-editor-runtime.md`

### Planning, Execution, And Validation

Covered partially by:

- `#9`
- `#10`
- `#11`

Action:

- absorb into `agent-04-workflows-planner-validation.md`

### UI Shell And Settings

Covered partially by:

- `#1`
- `#2`
- `#4`
- `#5`
- `#6`
- `#8`

Action:

- absorb into `agent-05-ui-shell-and-settings.md`

### Migration And Cutover

Covered partially by:

- `#3`
- `#4`
- `#7`

Action:

- absorb into `agent-06-migration-backlog-and-issues.md`

## Closure Rules

When implementation begins, use these rules:

- close an issue directly only if the final user-visible behavior is still the same after the refactor
- otherwise close it with a replacement note referencing the new refactor track or successor issue
- do not keep old builder-shaped issues open if the underlying surface is being removed

## Planning Implication

The issue tracker confirms that the repo is already pushing toward:

- stronger planning before edits
- stronger runtime validation
- less confusing UI
- better settings IA

But it does not yet encode the new target architecture on its own.
The refactor plan package must therefore lead the restructuring instead of passively following the current issue vocabulary.
