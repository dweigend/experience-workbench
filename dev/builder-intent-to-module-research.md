# Builder Intent-to-Module Research

## Status Note

This note captures an earlier planning direction before the current tree-based
folder-first refactor decisions solidified.

Its core value still holds, but the long-term target should now be read as:

- near term: intent -> module or bounded current ownership
- long term: intent -> authoring node, then derived folder scope

This note reframes the earlier deep research for the current state of this repository.

## Why this matters here

The main Builder gap is not raw editing quality. The harder problem is mapping a
creative request to the correct ownership scope before any edit starts.

That problem shows up clearly in the current issue sequence:

- `#10` asks for intent-to-module planning
- `#11` asks for bounded multi-file execution after planning exists
- `#9` asks for stronger runtime-aware validation after execution becomes broader

In this repository, the first safe step is not a bigger Builder UI. It is a separate planner lab that lets us test ownership mapping without destabilizing the existing bounded Builder flow.

## What the repo already gives us

The repository already has a useful ownership model in `src/lib/experiences/builder.ts`.

Each module definition includes:

- a stable module id
- a user-facing title
- the owned file name
- a responsibility description
- rules about what should stay in or out of scope
- prompt hints and reference files

That metadata is already strong enough for a first bounded planning experiment. We should use it before adding new indexing layers, AST search, runtime scene inspection, or multi-file orchestration.

## Why `#10` comes first

The existing Builder MVP is deliberately narrow:

- one selected module
- one selected file
- one-file OpenCode edit
- validation and rollback around that one-file change

That means `#10` is the smallest useful experiment:

- it adds a decision layer before execution
- it leaves the executor untouched
- it tells us whether users benefit from a local/global ownership check
- it produces reusable domain models that can later feed Builder UI, validation, and multi-file plans

By contrast:

- `#11` is a larger scope jump because it needs step planning, file budgets, and rollback semantics
- `#9` is important, but runtime-preview validation becomes more urgent once we trust the planner enough to expand execution scope

## Proposed first slice

Build a temporary `/builder/lab` route that is repo-backed but UI-independent from the production Builder.

The lab should let us:

- choose an experience
- choose the current module
- enter a free-form prompt
- switch between planner strategies
- run a planner check without editing files
- optionally execute only when the result stays local to the current module

The planner output should stay compact:

- `classification`: `local-current`, `local-other`, or `global`
- `recommendedNodeId` or `recommendedModuleId` during transition
- `candidateModuleIds`
- `nextAction`
- short rationale
- `canExecuteDirectly`

## Explicit non-goals for this slice

- no multi-file execution
- no AST ownership search
- no runtime scene inspection
- no preview-behavior validation
- no persistent lab history
- no product Builder UI integration yet

## Sequence after the lab

If the lab proves useful, the next phases are clearer:

1. decide how much of the planner should move into the Builder UI
2. add runtime-aware validation signals for repeated Builder experiments
3. design bounded multi-file plans on top of the proven planner contract

The key idea is simple: planning first, execution second, runtime validation third.
