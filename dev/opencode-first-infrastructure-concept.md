# OpenCode-First Infrastructure Concept

## Status

This note is a coordination document for upcoming refactors.

It is not an implementation spec.

It should align the existing builder, tree, and planning notes around one
clear infrastructure direction:

- OpenCode should be the primary execution substrate
- OpenCode should also become the primary context-management substrate
- the app should stay responsible for shell UX, preview isolation, and project
  mapping

## Why This Note Exists

The current research already points in one direction:

- `dev/BUILDER-WORKSPACE.md` defines a bounded OpenCode edit flow
- `dev/tree-based-builder-editor-refactor.md` defines the editor-facing
  authoring model
- `dev/opencode-native-builder-refactor.md` argues for OpenCode-native workflow
  state
- `dev/builder-intent-to-module-research.md` argues that planning should happen
  before execution scope expands

What is still missing is an explicit infrastructure concept for:

- `LSP`
- `formatters`
- `skills`
- `rules`
- `agents`
- `MCP`
- event streams
- console and diagnostics integration

That gap matters because the repo is currently OpenCode-aware, but not yet
fully OpenCode-shaped.

## Working Thesis

The next coordinated refactor should treat OpenCode as the default system for:

- session execution
- agent selection
- skill loading
- instruction loading
- code intelligence via LSP
- formatting
- task-oriented shell execution
- external tool expansion through MCP
- event streaming for workflow state

The app should not try to reimplement those concerns unless OpenCode lacks a
required primitive.

The app should remain responsible for:

- shell-safe route loading
- preview iframe isolation
- WebGPU runtime ownership
- authoring-tree selection
- experience-specific ownership mapping
- UI projections such as Problems, Console, and inspector panels

This is the key split:

- OpenCode owns execution and context
- the app owns projection and product UX

## What Is Already OpenCode-First

The repository already has several strong OpenCode-first decisions:

- committed baseline config in `opencode.jsonc`
- per-process local runtime management in
  `src/lib/opencode/local-instance.server.ts`
- server-side auth sync in `src/lib/opencode/openrouter-auth.server.ts`
- runtime config generation in
  `src/lib/opencode/opencode-runtime-config.server.ts`
- fresh-session prompt execution in
  `src/lib/opencode/run-opencode-prompt.server.ts`
- session diff and revert handling in
  `src/lib/opencode/run-opencode-prompt.server.ts`
- bounded OpenCode builder orchestration in
  `src/lib/opencode/builder-v1-run.server.ts`

These are the right primitives to keep.

The repo is already correctly using OpenCode as:

- local runtime
- provider auth boundary
- prompt execution layer
- diff source
- revert source

## Where The Repo Still Uses App-Native Concepts Too Early

Several important concerns still sit outside OpenCode even though OpenCode has
relevant infrastructure for them.

### 1. Validation is still app-native

`src/lib/opencode/builder-v1-validation.server.ts` runs `bun run check`
directly through `child_process.spawn`.

That works, but it means:

- validation history is not an OpenCode session primitive
- shell output is not naturally part of OpenCode workflow state
- future Console surfaces will need extra bridging logic

The long-term direction should be to route task-oriented validation through
OpenCode shell or PTY primitives rather than direct app-owned process spawning.

### 2. Diagnostics are not yet projected from OpenCode-native signals

The workbench currently has no OpenCode-backed diagnostics flow from:

- LSP
- formatter status
- session command output
- PTY output
- event subscriptions

Today the builder mainly surfaces coarse validation results and logs, not
editor-grade diagnostics.

### 3. Skills are not yet part of the repo contract

The repo currently has:

- `AGENTS.md`
- `opencode.jsonc`

It does not yet have project-local OpenCode skills under:

- `.opencode/skills/`
- `.agents/skills/`
- `.claude/skills/`

That is a missed opportunity because this repo has strong domain-specific
responsibility boundaries that fit skills extremely well.

### 4. MCP is present as a settings concept, but not as an architectural policy

The repo has configurable MCP settings in
`src/lib/opencode/opencode-settings-store.server.ts` and sync logic in
`src/lib/opencode/opencode-runtime-settings.server.ts`.

But there is not yet a clear policy for:

- which MCP servers are actually worth enabling
- which agents may access them
- how to avoid context bloat
- when MCP is better than skills or built-in tools

## Official OpenCode Constraints And Opportunities

The OpenCode docs make the intended model fairly explicit.

### Skills

OpenCode skills are discovered from the repo or user config and are loaded
on-demand through the native `skill` tool.

This is important because it supports lazy context loading instead of forcing
all domain instructions into the base prompt.

That is a strong fit for this repo because the experience template already has
clear semantic ownership boundaries.

One important precision:

- skills are not a hard automatic file-extension dispatch system
- OpenCode discovers them and makes them available to the agent
- the repo should therefore make skill loading *tree-guided* rather than trying
  to fake automation through giant prompt assembly

The intended pattern should be:

- tree node kind decides likely task domain
- folder-derived authoring scope decides concrete ownership
- tree metadata recommends skills and agents
- LSP and formatters react to the actual file type
- MCP stays optional and narrow

### Rules and instructions

OpenCode treats `AGENTS.md` as shared project rules and also supports
`instructions` in `opencode.json`.

This makes it possible to keep the global project contract concise while moving
deeper workflow guidance into modular files.

### Agents

OpenCode has first-class primary agents and subagents.

That means the app should not invent a second agent taxonomy unless the product
genuinely needs one.

The app should instead configure a minimal OpenCode agent set that matches the
builder and workbench workflows.

### LSP

OpenCode integrates with LSP servers and uses diagnostics to provide feedback
to the LLM.

This is directly relevant to the current builder/editor gap. Diagnostics should
be sourced from OpenCode LSP capabilities as much as possible.

### Formatters

OpenCode automatically formats files after edits when matching formatters are
available.

This means formatting policy should be defined in OpenCode config rather than
being rebuilt inside builder-specific code paths.

### MCP

The docs explicitly warn that MCP servers add to context and can become
expensive quickly.

This means MCP should stay narrow, explicit, and agent-scoped.

The default instinct should not be “add more MCP”.

The default instinct should be:

1. use built-in OpenCode tools first
2. use skills second
3. use MCP only where external capabilities are actually needed

### Server and SDK

OpenCode exposes a headless server, SDK, and event streams.

That supports a product architecture where the app consumes OpenCode events and
projects them into workbench UI surfaces instead of persisting a parallel
workflow model too early.

## Why Skills Matter So Much In This Repo

This repository should not treat skills as a generic convenience feature.

They should become a core context-management mechanism.

The main reason is that the repo has two strong kinds of structure:

- stable template ownership by simulation concern
- stable app-shell responsibilities around builder, preview, and OpenCode

That means skills can map to durable responsibility clusters rather than ad hoc
prompt fragments.

This is better than one giant project prompt because it keeps context selective.

### What skills should manage here

Skills should primarily encode:

- responsibility boundaries
- file ownership heuristics
- reference-file loading rules
- common validation expectations
- common failure modes
- file-type-specific editing guidance
- context loading strategy

### What skills should not become

Skills should not become:

- hidden business logic
- a replacement for committed template docs
- a replacement for the authoring tree
- a replacement for deterministic validation

### Best-practice constraints for skills

The OpenCode docs and current repo direction imply several practical rules:

- do not create one giant `threejs-project` skill
- do not create one skill per individual file
- prefer one skill per recurring workflow or durable file-family cluster
- make each `description` specific enough that the agent can choose it
  correctly
- keep repo-wide standards in `AGENTS.md` and `instructions`, not inside every
  skill
- let skills carry domain behavior while `LSP` carries language intelligence
- keep formatters outside skills so formatting rules are not duplicated
- restrict skill visibility by agent where the domain boundary is meaningful

## Recommended Skill Topology

The best fit is not one skill per file extension.

The better fit is one skill per responsibility cluster in the experience and
one small set for workbench internals.

### Experience-domain skills

Suggested first project-local skills:

- `experience-contract`
  - global ownership boundaries for the template
  - handles `manifest.ts`, `state.ts`, and repo-visible experience docs
- `experience-module-typescript`
  - default skill for TypeScript-backed experience nodes
  - handles common file-scoped module edits and reference-file discipline
- `shader-authoring`
  - handles future `.glsl`, `.wgsl`, material snippets, and shader-oriented
    rendering constraints
- `asset-pipeline`
  - handles future `.glb`, texture, metadata, and scene-content asset workflows
- `threejs-runtime-debug`
  - handles preview/runtime failure analysis, likely causes, and safe fixes
- `tree-authoring-routing`
  - handles node selection, scope reduction, and node -> file/reference/skill
    mapping rules

### Workbench skills

Suggested workbench-facing skills:

- `workbench-svelte-shell`
  - builder UI, shell layout, sidebar/inset constraints, shared design-system
    usage
- `workbench-opencode-integration`
  - local runtime lifecycle, sessions, diffs, revert, event consumption
- `workbench-diagnostics-console`
  - Problems/Console projection, PTY/LSP bridging, error surfacing

### Why this topology is better

This shape matches how users think:

- they select a world concern
- they perform an editing workflow
- they debug a runtime or validation failure

It also matches the tree-based direction better than extension-only skills.

It also leaves room for future file-type growth without rebuilding the whole
context system. The likely file families over time include:

- `.ts` and `.js` for experience runtime modules
- `.svelte` for workbench and shell UI
- `.glsl` or `.wgsl` for shaders
- `.json` and `.md` for manifests, metadata, and docs
- binary or media assets such as `.glb`, textures, and audio files

Those should not each force a separate global prompt path.

They should combine:

- tree-guided skill recommendations
- file-type-driven LSP and formatter behavior
- selective MCP only when native OpenCode capabilities are not enough

## How Skills Should Work With The Authoring Tree

The tree-based editor note already argues that the selected authoring node
should become the canonical editor selection model.

That suggests a clean rule:

- authoring selection determines the likely skill set
- the loaded skill set determines context loading strategy
- OpenCode then executes within that bounded context

This is the core integration point between:

- `dev/tree-based-builder-editor-refactor.md`
- `dev/builder-intent-to-module-research.md`
- this OpenCode-first infrastructure note

The likely flow becomes:

1. user selects an authoring node
2. app maps node to primary file, reference files, recommended skills, and
   allowed agents
3. OpenCode receives the task with the relevant skill affordances
4. LSP, formatter, and shell outputs feed back into the workbench UI

The tree should therefore carry more than labels and hierarchy.

Recommended tree metadata includes:

- `nodeKind`
- `primaryFile`
- `referenceFiles`
- `recommendedSkills`
- `allowedAgents`
- `expectedLsp`
- `validationProfile`
- `previewDebugAffordances`

This makes the tree an OpenCode router rather than a prettier file browser.

## Recommended Rules Strategy

The project should keep `AGENTS.md` as the concise always-on contract.

It should then move more detailed, reusable instructions into modular files
loaded through OpenCode config or skills.

Recommended split:

- `AGENTS.md`
  - repo defaults
  - broad architecture rules
  - mandatory shell/build/tooling conventions
- `opencode.jsonc` `instructions`
  - reusable instruction files that apply broadly
- project skills
  - task-specific or domain-specific on-demand instructions

This avoids one giant project prompt while keeping team-visible behavior
committed to the repo.

## Recommended Agent Strategy

Do not create many custom agents immediately.

The correct first move is to stay close to OpenCode’s built-in model and add
only the smallest project-specific layer.

Recommended approach:

- keep `build` as the main execution agent
- keep `plan` as the read-only planning/review agent
- keep `general` and `explore` as subagent foundations
- add only a small number of project-specific agents if the workflow requires
  stable specialization

If custom agents are added, they should be justified by durable workflow
differences, for example:

- `experience-editor`
- `runtime-debugger`
- `workbench-reviewer`

Each should primarily differ by:

- prompt
- permission scope
- skill permissions
- MCP permissions

not by duplicating app-side orchestration logic.

## Recommended LSP Strategy

OpenCode LSP support should become a first-class input to the workbench.

This repo should treat LSP as useful for two different consumers:

- the LLM
- the human-facing editor UI

Recommended direction:

- keep OpenCode LSP enabled in committed config
- explicitly tune the TypeScript and Svelte setup where needed
- let file extensions drive language-server and formatter behavior
- project diagnostics into Code and Problems surfaces
- prefer LSP-backed diagnostics before custom output parsers where possible

The intended split should be explicit:

- tree decides task domain and likely skill set
- file type decides LSP and formatter behavior

This matters especially because the builder and workbench are meant to feel
like a real editor rather than a prompt runner.

## Recommended Formatter Strategy

Formatting should be defined as OpenCode behavior, not builder-specific glue.

This repo already uses Biome and should keep that as the main formatter policy.

The goal is:

- OpenCode edits produce repo-consistent formatting automatically
- the app does not need its own formatting orchestration path

This should be captured in committed OpenCode config rather than hidden in
runtime-only settings.

## Recommended MCP Strategy

MCP should stay deliberately small.

The repo should avoid using MCP for capabilities that OpenCode already has
natively.

That means:

- do not use filesystem MCP as the default workspace access path
- do not use MCP as a substitute for skills
- do not enable broad high-token MCP servers by default

MCP is best reserved for concrete external integrations such as:

- browser/devtools automation
- remote documentation systems
- GitHub or issue tracker workflows
- specialized asset pipelines outside the repo

MCP access should be:

- explicit
- permission-scoped
- ideally agent-scoped

## Recommended OpenCode Config Direction

The committed `opencode.jsonc` should evolve from a minimal baseline into a
small but opinionated project contract.

It should remain stable and team-visible.

The likely next additions are:

- `instructions`
- `agent`
- `lsp`
- `formatter`
- `permission.skill`
- selected MCP definitions where they are truly justified

This config should *not* become a custom prompt-construction layer.

Its purpose is to expose native OpenCode structure:

- shared instructions
- agent visibility
- skill permissions
- LSP and formatter expectations
- narrow MCP affordances

The runtime settings UI should remain useful for:

- model choice
- provider auth
- local opt-in integrations

But core repo behavior should live in committed config where possible.

## Implications For Builder And Workbench Refactors

### 1. Builder execution

The builder should move closer to OpenCode-native sessions and events, not
farther away.

This supports the direction already argued in
`dev/opencode-native-builder-refactor.md`.

### 2. Planning

Planner outputs should eventually include:

- recommended authoring node
- recommended skills
- recommended reference files
- execution scope recommendation

That extends the intent-routing direction in
`dev/builder-intent-to-module-research.md`.

### 3. Editor UX

The workbench should expose:

- Code
- Problems
- Console
- Preview

and those surfaces should be backed by OpenCode-native signals wherever
possible.

### 4. Preview boundary

The preview runtime should remain app-owned and isolated.

OpenCode should not replace the browser runtime for the actual Three.js
experience. It should support editing, diagnostics, and orchestration around
that runtime.

The coordinated rendering direction should also be explicit:

- the new runtime path should target WebGPU only
- app-owned preview infrastructure should remove legacy WebGL paths during the
  refactor

## Recommended Refactor Sequence

### Phase 1: committed OpenCode contract

- expand `opencode.jsonc` with instructions, LSP, formatter, and skill
  permissions
- keep the baseline small and team-readable

### Phase 2: project-local skills

- add a first small skill set under `.opencode/skills/`
- encode template ownership and major responsibility clusters
- keep skills concise and task-selective

### Phase 3: diagnostics and console substrate

- project OpenCode-native diagnostics into the editor
- route task-oriented validation through OpenCode-native execution paths
- establish a product Console backed by OpenCode shell or PTY plus preview
  runtime signals

### Phase 4: planner and tree integration

- extend planning outputs to include skill recommendations
- map authoring nodes to default skill sets and reference-file policies
- make tree metadata the canonical source for skill and agent recommendation

### Phase 5: agent refinement

- only after the previous phases, add project-specific agents if the workflow
  proves that the built-ins are not enough

## Coordination With Existing Dev Notes

This note should be read together with:

- `dev/BUILDER-WORKSPACE.md`
  - for the current builder boundary and preview contract
- `dev/tree-based-builder-editor-refactor.md`
  - for the authoring-tree direction
- `dev/opencode-native-builder-refactor.md`
  - for session-native workflow execution
- `dev/builder-intent-to-module-research.md`
  - for planner-first routing
- `dev/DESIGN.md`
  - once Problems/Console/Code surfaces are designed into the workbench shell

The intended synthesis is:

- tree for authoring
- planner for routing
- skills for selective context
- OpenCode for execution and tooling
- app shell for UX, preview isolation, and WebGPU runtime ownership

## Non-Goals

This concept does not propose:

- turning the builder into a general-purpose filesystem IDE
- replacing the preview with an OpenCode-rendered runtime
- using MCP everywhere
- storing hidden workflow logic only inside skills
- replacing deterministic app validation with prompt-only reasoning
- building a second app-owned prompt-injection or context-assembly system

## Summary

The repo should move from “OpenCode-integrated” to “OpenCode-shaped”.

That means:

- use OpenCode-native capabilities before inventing app-native equivalents
- use skills as the main selective context mechanism for domain workflows
- use LSP and formatter support as shared infrastructure, not as editor extras
- keep MCP explicit and narrow
- keep the app focused on shell UX, preview isolation, and projection

If this direction is adopted, future builder and workbench refactors can stay
coherent instead of independently growing:

- a planner system
- a tree system
- an editor system
- a diagnostics system
- and a prompt system

OpenCode should be the shared substrate underneath those surfaces.

## References

- OpenCode Rules: <https://opencode.ai/docs/rules/>
- OpenCode Agents: <https://opencode.ai/docs/agents/>
- OpenCode Agent Skills: <https://opencode.ai/docs/skills>
- OpenCode LSP Servers: <https://opencode.ai/docs/lsp>
- OpenCode MCP Servers: <https://opencode.ai/docs/mcp-servers/>
- OpenCode Tools: <https://opencode.ai/docs/tools>
- OpenCode Formatters: <https://opencode.ai/docs/formatters>
- OpenCode SDK: <https://opencode.ai/docs/sdk/>
- OpenCode Server: <https://opencode.ai/docs/server/>
