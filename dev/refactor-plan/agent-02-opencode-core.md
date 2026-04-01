# Agent 02: OpenCode Core

## Mission

Define the OpenCode-first infrastructure contract for the refactor.
This agent owns how the app uses OpenCode as the native substrate for execution, context, sessions, and agent work.

## Deliverables

- OpenCode runtime contract
- session and child-session model for the product
- project-local rules and skills strategy
- agent set and role policy
- permissions, formatter, LSP, and MCP policy
- clear boundary between OpenCode truth and app projections

## In Scope

- `opencode.jsonc` target direction
- runtime config policy
- sessions, messages, parts, diffs, revert model
- skills, rules, agents, commands, permissions
- event projection strategy
- project-local OpenCode contract

## Out Of Scope

- filesystem tree layout
- detailed UI composition
- exact view designs
- Three.js viewport specifics

## Read First

- `dev/opencode-first-infrastructure-concept.md`
- `dev/opencode-native-builder-refactor.md`
- `dev/BUILDER-WORKSPACE.md`
- `src/lib/opencode/*`
- `opencode.jsonc`
- `src/lib/opencode/README.md`

## Ground Truth Sources

Primary:

- https://opencode.ai/
- https://opencode.ai/docs/
- https://opencode.ai/docs/sdk/
- https://github.com/anomalyco/opencode

Focus areas:

- tools
- rules
- agents
- skills
- permissions
- formatters
- LSP servers
- MCP servers
- SDK/server/event capabilities

## Current Repo State

Today the repo already has:

- a per-process local runtime
- server-side provider auth sync
- fresh-session prompt execution
- diff and revert access
- builder-v1 orchestration

But it still treats some workflow concerns as app-native too early.

## Locked Decisions

1. OpenCode owns execution and context.
2. The app owns projection, shell UX, preview isolation, and deterministic validation.
3. Workflow state should be projected from sessions, messages, parts, diffs, and child sessions where possible.
4. The refactor should not invent a parallel primary workflow database unless OpenCode lacks a required primitive.
5. Skills should become a core context-management mechanism in this repo.
6. MCP must remain narrow and justified.

## Required Output

The resulting design must define:

- which OpenCode primitives become product truth
- what app state remains local and purely presentational
- how skills are organized and loaded
- how rules and instructions are layered
- which agent roles the product needs
- how session status and events reach the UI
- how validation tasks relate to OpenCode-native execution

## Work Packages

1. Baseline audit
   Map current `src/lib/opencode/*` responsibilities and identify which ones remain valid.
2. Native truth definition
   Define the session/message/part/diff model that the new workspace projects from.
3. Project contract
   Define rules, skills, agent set, permissions, formatter, and LSP expectations.
4. MCP policy
   Define where MCP is allowed, why, and for which agent roles.
5. Integration contract
   Define how the app consumes OpenCode status, events, questions, permissions, and diffs.

## Quality Gates

Minimum gates for implementation work in this stream:

- `bun run lint`
- `bun run check`
- `bun run test`

Use `bun run validate` when OpenCode-facing changes affect wider app wiring.

## Handoffs

Send outputs to:

- `agent-04-workflows-planner-validation.md`
  Needs execution and session truth
- `agent-05-ui-shell-and-settings.md`
  Needs status surfaces and settings IA requirements
- `agent-06-migration-backlog-and-issues.md`
  Needs legacy-vs-native replacement boundaries

## Risks To Validate

- rebuilding workflow concepts that OpenCode already provides
- overusing MCP and bloating context
- keeping builder-v1 concepts alive just because they already exist
- under-specifying skill and rules policy
- splitting provider, runtime, and workflow surfaces in a way that fragments the new workspace

## Acceptance Criteria

- the target model states clearly what OpenCode owns and what the app owns
- session and child-session behavior can back the new workflow UI
- project-local skills and rules have an intentional structure
- formatter, LSP, and permission policy are explicit
- the design avoids introducing a second primary orchestration model
- the required quality gates for implementation are explicit

## GitHub Issues

Directly informs:

- `#5`
- `#8`
- `#9`
- `#10`
- `#11`

And creates the architecture needed to resolve several current UI and workflow issues in a durable way.
