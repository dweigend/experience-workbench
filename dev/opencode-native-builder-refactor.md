# OpenCode-Native Builder Refactor

## Status

This document is a working synthesis of the current research threads.

It is not a fixed architecture decision.

It should be read as:

- a congruent picture of where the current explorations seem to point
- a candidate target shape for the next refactor discussion
- a way to compare options against a consistent OpenCode-first frame

Where the document sounds directional, read that as a recommended working
hypothesis, not as a locked decision.

## Goal

Define the next meaningful refactor for the builder so that:

- OpenCode becomes the real workflow and execution substrate
- the builder stays compatible with the tree-based editor direction in
  `dev/tree-based-builder-editor-refactor.md`
- targeted node-scoped edits remain fast and safe
- agentic workflows for broader tasks become possible without inventing a second
  orchestration system
- workflow state becomes transparent and exportable for later visualization

This document is intentionally scoped as an architectural concept, not an
implementation spec.

---

## Working Hypothesis

The strongest current direction is to move the builder from a custom run-record
model toward an
OpenCode-native session model.

OpenCode should be treated as the workflow source of truth through these
primitives:

- `Session`
- `parentID` and child sessions
- `Message`
- `Part`
- `todo`
- `diff`
- `revert` / `unrevert`
- `session.status`
- `message.part.updated`
- `permission` / `question`
- configured agents and commands

This would imply that the builder eventually stops treating local builder run
JSON files as the canonical
workflow state.

Local app state should be limited to:

- route state
- UI preferences
- small caches for rendering convenience

In that model, workflow-related state would be projected from OpenCode sessions and
events.

---

## How This Fits The Tree-Based Refactor

The tree-based editor refactor still looks like the right editor-facing
direction.

The important alignment is:

- the **authoring tree** becomes the canonical selection model for the UI
- OpenCode **sessions and parts** become the canonical execution model

That suggests a product split into two clear concerns:

1. **Authoring selection**
   - selected experience
   - selected authoring node
   - node -> folder and file scope mapping
   - node -> inspector projection
   - node -> recommended skills and agents
   - node -> expected LSP and validation profile

2. **Execution and workflow**
   - targeted edit sessions
   - workflow sessions
   - child sessions
   - tool calls
   - todo state
   - diffs
   - rollback state

This is compatible with `dev/tree-based-builder-editor-refactor.md` because
that document already recommends:

- node-first navigation
- folder-first authoring with node-local scope
- preserved preview boundary
- preserved OpenCode core

The main shift in this picture is that the orchestration layer becomes much
more native to
OpenCode.

---

## Design Principles

### 1. Prefer OpenCode primitives as workflow truth

Avoid introducing a parallel persisted model such as:

- `BuilderWorkflowRun`
- `BuilderStep`
- `BuilderTask`
- `BuilderCheckpoint`
- `BuilderTrace`

as persisted primary entities.

If the UI needs those concepts, derive them from:

- sessions
- messages
- parts
- todos
- diffs
- permissions
- questions
- child sessions

### 2. Keep the authoring layer separate from the execution layer

The authoring tree is not a workflow engine.

It should answer:

- what the user selected
- which file owns that concept
- which references are relevant
- which prompt hints and controls belong there
- which skills are likely relevant
- which agent profile is appropriate
- which validation profile applies
- which LSP and formatter expectations the node implies

It should not decide:

- how tasks are split into subagents
- how progress is stored
- how rollback works

In the current hypothesis, those concerns should remain with OpenCode.

### 3. Keep deterministic work outside the agent model

Validation should likely remain deterministic app code.

Use OpenCode for:

- prompting
- agent selection
- subtask execution
- traceability
- diff and revert

Use app code for:

- route handling
- selection mapping
- validation commands
- preview URL construction
- machine-readable export projections

### 4. Prefer projection over duplication

If the UI needs a workflow timeline or Mermaid export, build it as a
read-model projection of OpenCode data rather than as an independently stored
model.

---

## Candidate Target Architecture

## 1. Filesystem Layer

Owns:

- experience directories
- file discovery
- source reads and writes
- optimistic revisions

Keep existing responsibilities in:

- `src/lib/experiences/discovery.server.ts`
- `src/lib/experiences/source.server.ts`
- `src/lib/experiences/scaffold.server.ts`

The earlier assumption that the current experience directory layout could remain
stable should no longer be treated as active direction.

The coordinated refactor now allows and expects a new experience directory
layout where the folder-first authoring tree requires one.

---

## 2. Runtime Layer

Owns:

- preview imports
- play route runtime boot
- runtime error boundaries

Keep this separate from the builder orchestration refactor.

The preview iframe stays first-class and should not be rewritten in the same
change.

---

## 3. Authoring Layer

Owns:

- authoring node ids
- labels
- hierarchy
- node visibility
- node -> primary folder
- node -> entry files
- node -> reference files
- node -> allowed structural actions
- node -> inspector sections

Suggested files:

- `src/lib/experiences/authoring-tree.ts`
- `src/lib/experiences/authoring-tree.server.ts`

This layer should sit above the current `builder.ts` metadata and reuse it.

The immediate shape should be:

- node-first routing
- folder-first ownership
- no editor-only scene graph storage
- no raw filesystem browser

Recommended tree metadata:

- `nodeKind`
- `folderPath`
- `entryFiles`
- `referenceFiles`
- `recommendedSkills`
- `allowedAgents`
- `expectedLsp`
- `validationProfile`
- `previewDebugAffordances`

This is important because the authoring tree should become the app-owned router
into OpenCode, not a second prompt-assembly system.

---

## 4. OpenCode Integration Layer

This looks like the main refactor target.

It should be split into small modules that stay close to OpenCode concepts.

Suggested module direction:

- `src/lib/opencode/opencode-agent-config.server.ts`
  Builds agent and command config fragments for the runtime.
- `src/lib/opencode/opencode-session.server.ts`
  Thin wrappers around native session APIs:
  create, get, children, messages, diff, revert, unrevert, todo, abort.
- `src/lib/opencode/opencode-event-bridge.server.ts`
  Owns the singleton SSE subscription to the local OpenCode runtime.
- `src/lib/opencode/opencode-event-projector.server.ts`
  Builds read-only projections from streamed events and bootstrap API reads.
- `src/lib/opencode/opencode-targeted-edit.server.ts`
  Owns the node-scoped focused edit flow.
- `src/lib/opencode/opencode-workflow-run.server.ts`
  Owns broader workflow sessions that intentionally allow subagents and todo
  updates.
- `src/lib/opencode/opencode-workflow-export.server.ts`
  Exports workflow snapshots as machine-readable JSON and Mermaid text.

These modules should not create a custom workflow abstraction layer. They would
ideally
compose OpenCode primitives with minimal adaptation.

---

## 5. Builder UI Layer

Owns:

- node selection
- session selection
- timeline rendering
- inspector rendering
- code tab
- prompt tab
- logs / workflow tab

Suggested UI shape:

- left: authoring tree
- center: preview
- right: properties, code, prompt, workflow

The workflow tab should not invent semantics. It should render OpenCode
projections.

---

## OpenCode Agent Model

## Current Recommendation

Use the native OpenCode agent model first and keep customization minimal.

Initial agent strategy:

- `build`
  Default editing agent for builder work.
- `plan`
  Read-only planning and scope analysis.
- `general`
  Subagent for broader multistep work and parallel research.
- `explore`
  Subagent for code and file discovery.

This repo should probably avoid introducing multiple custom builder-specific
agents until
there is a proven gap in the native set.

### Why

OpenCode already encodes:

- primary vs subagent mode
- permission rules
- hidden agents
- steps limits
- task delegation

The builder should consume that model, not replace it.

## Repo-specific tuning

Repo-specific behavior should mostly come from:

- `AGENTS.md`
- agent prompt overrides in runtime config
- permissions
- commands
- authoring-node prompt hints
- tree-provided skill recommendations
- committed instructions in OpenCode config

Not from a large custom agent taxonomy.

The key refinement is:

- do not try to auto-load behavior from raw file extensions alone
- let the authoring node choose likely skill visibility
- let `LSP` and formatter behavior still follow the actual file type

## Recommended runtime config direction

Extend the current runtime config so it reflects the native OpenCode model more
fully:

- keep `build` as default primary agent
- add explicit `plan` primary agent config
- expose `general` and `explore` subagents explicitly
- keep `primary_tools` restrictions where useful
- keep permission boundaries aligned with the builder contract

The current `src/lib/opencode/opencode-runtime-config.server.ts` already points
in this direction and should evolve rather than be bypassed.

---

## Two Candidate Native Execution Modes

The builder could support two OpenCode-native execution paths.

## A. Targeted Edit Mode

Best suited when the selected authoring node maps clearly to one primary file and the
user request is local.

### Contract

- one selected node
- one primary backing file
- optional reference files as read context
- recommended skills derived from the selected node
- language intelligence from file-type LSP support
- one OpenCode session
- one prompt
- deterministic validation after prompt
- revert on failure using OpenCode session revert

### OpenCode usage

- `session.create`
- `session.prompt`
- `session.diff`
- `session.revert`
- optional `session.delete` only when keeping no history is intentional

### Likely change from the current MVP

If workflow history becomes part of the product, the session should likely be
preserved by default.

The current pattern in `run-opencode-prompt.server.ts` deletes sessions unless
explicitly kept. For a native workflow UI, targeted edit sessions should become
visible builder artifacts rather than disposable implementation details.

## B. Workflow Mode

Best suited when the request is broader than one file or benefits from planning,
subtasks, or multiple passes.

### Contract

- one root session for the builder request
- optional `plan` first pass
- tree-derived skill and agent recommendations
- `todo` updates for progress
- subagent work through OpenCode task semantics
- child sessions as the real subtask tree
- no custom app task DB

### OpenCode usage

- `session.create`
- `session.prompt` or `session.promptAsync`
- `todo.updated`
- child sessions through task/subagent usage
- `session.children`
- `session.diff`
- `session.abort`

### Guardrail

Workflow mode should be intentional, not accidental.

The default path for node-local edits should stay targeted and narrow in scope.

---

## OpenCode EventBridge

## Goal

Mirror the way OpenCode itself drives its UI:

- subscribe once
- reduce events into state
- project UI views from that state

## Proposed design

The most coherent approach seems to be one singleton bridge per app process and
runtime config.

Suggested responsibility split:

### `opencode-event-bridge.server.ts`

Owns:

- ensuring the local runtime exists
- opening `client.event.subscribe()`
- reconnecting on runtime restart
- buffering recent events
- fan-out to local subscribers

This module should not interpret builder semantics. It should only own transport and
delivery.

### `opencode-event-projector.server.ts`

Owns:

- reducing OpenCode events into in-memory projections
- bootstrapping missing state through direct SDK reads
- answering queries such as:
  - session timeline
  - current diff
  - pending permissions
  - todos
  - child session list
  - current status

This keeps transport separate from projection logic.

## Event set that matters most

The builder would primarily care about:

- `session.created`
- `session.updated`
- `session.deleted`
- `session.status`
- `session.diff`
- `session.error`
- `message.updated`
- `message.part.updated`
- `message.part.delta`
- `message.part.removed`
- `todo.updated`
- `permission.updated` or `permission.asked`
- `question.asked`
- `question.replied`
- `question.rejected`

## Browser integration

The browser should probably not talk directly to the local OpenCode runtime.

Instead:

1. app server owns the OpenCode runtime client
2. app server owns the EventBridge subscription
3. builder UI consumes a repo-local endpoint or stream backed by the bridge

This keeps:

- auth server-side
- runtime lifecycle server-side
- UI independent from OpenCode transport details

---

## Workflow And Metadata Refactor

## Current problem

The current builder metadata and workflow state is split across:

- module metadata in `src/lib/experiences/builder.ts`
- local builder run records in `.local/builder-v1/...`
- implicit OpenCode session data

That creates two competing truths.

## Refactor direction

The cleaner split appears to be:

### Authoring metadata

Owned by the repo:

- authoring node definitions
- module/file ownership
- prompt hints
- inspector definitions

### Workflow metadata

Owned by OpenCode:

- session tree
- message sequence
- parts
- todo state
- diff state
- revert state
- agent and subagent activity

### UI-only metadata

Owned by the app:

- expanded panels
- selected timeline item
- last-opened tab
- optional pinned sessions

## What should be removed or demoted

The following should likely stop being canonical:

- `.local/builder-v1/runs/*`
- custom builder status flags that duplicate `session.status`
- custom rollback/checkpoint systems that duplicate snapshot/revert

Deterministic validation results can still exist in app code, but they should be
attached to the OpenCode-backed workflow, not stored as a parallel run history.

## Recommended machine-readable annotation pattern

When the app creates a builder session or sends a builder prompt, one useful
option would be to include one
synthetic machine-readable part in the session context.

That part should record builder-facing context such as:

- experience id
- selected authoring node id
- execution mode
- primary file
- reference files

This could be embedded as OpenCode message part metadata rather than as a
separate app run record.

Example conceptual shape:

```ts
type BuilderContextMetadata = {
  source: "builder";
  experienceId: string;
  authoringNodeId: string;
  mode: "targeted-edit" | "workflow";
  primaryFile: string;
  referenceFiles: string[];
};
```

Important:

- this is not a new persistence system
- it is metadata carried inside native OpenCode message parts
- projections can read it later without local builder JSON files

---

## Validation And Revert

Validation should remain deterministic and separate from the agent model.

Recommended sequence for targeted edit mode:

1. create or reuse session
2. prompt OpenCode
3. read diff for the new message
4. run `bun run check`
5. if validation fails:
   - call OpenCode revert for the message
   - attach validation failure details to the session as synthetic metadata or a
     machine-generated note
6. if validation passes:
   - keep the session and expose it in workflow views

This preserves:

- OpenCode as change truth
- app code as deterministic validator

without inventing a separate rollback stack.

---

## Transparent Workflow Export

## Goal

Provide a clean, read-only export format that another tool could use to render the
current workflow as Mermaid, a tree, or a richer visual graph later.

This export layer is explicitly not the visual builder itself.

## Design

Create an export projection that derives from OpenCode state on demand.

Suggested server module:

- `src/lib/opencode/opencode-workflow-export.server.ts`

Suggested outputs:

- `BuilderWorkflowSnapshot`
- `BuilderWorkflowMermaid`

## Snapshot shape

The exported JSON should stay close to OpenCode primitives.

Example:

```ts
interface BuilderWorkflowSnapshot {
  rootSession: Session;
  childSessions: Session[];
  statusBySessionId: Record<string, SessionStatus>;
  todosBySessionId: Record<string, Todo[]>;
  diffBySessionId: Record<string, FileDiff[]>;
  messagesBySessionId: Record<string, Message[]>;
  partsByMessageId: Record<string, Part[]>;
}
```

This is intentionally projection-oriented:

- no app-invented step ids
- no custom task ids
- no parallel run ids

## Mermaid output

Mermaid should be generated from the snapshot as a convenience format.

The first version should focus on:

- session tree
- agent/subagent nodes
- important tool calls
- patch / revert milestones
- status badges

Example direction:

```mermaid
flowchart TD
  S1["Session: terrain.shape"]
  S1 --> S2["Subagent: explore"]
  S1 --> S3["Subagent: general"]
  S1 --> D1["Diff: terrain.ts"]
  D1 --> V1["Validation: passed"]
```

This Mermaid string should be derived from OpenCode data and builder metadata,
not stored independently.

---

## Proposed File System Changes

The refactor should allow a rewrite of the experience directory layout where the
new tree-based builder needs one.

Suggested additions:

- `src/lib/experiences/authoring-tree.ts`
- `src/lib/experiences/authoring-tree.server.ts`
- `src/lib/opencode/opencode-agent-config.server.ts`
- `src/lib/opencode/opencode-session.server.ts`
- `src/lib/opencode/opencode-event-bridge.server.ts`
- `src/lib/opencode/opencode-event-projector.server.ts`
- `src/lib/opencode/opencode-targeted-edit.server.ts`
- `src/lib/opencode/opencode-workflow-run.server.ts`
- `src/lib/opencode/opencode-workflow-export.server.ts`
- `dev/opencode-native-builder-refactor.md`

Likely removals or deprecations after migration:

- `src/lib/opencode/builder-v1-runs.server.ts`
- parts of `builder-v1-run.server.ts` that act as custom workflow persistence

Suggested preserved modules:

- `src/lib/opencode/local-instance.server.ts`
- `src/lib/opencode/opencode-runtime-config.server.ts`
- `src/lib/opencode/edit-experience-file-with-opencode.server.ts` as a migration
  bridge or foundation
- `src/lib/opencode/builder-v1-validation.server.ts`

---

## Possible Migration Plan

## Phase 1: Authoring tree and native sessions

- add authoring tree definitions
- switch builder route to node-first selection
- preserve focused node-local edit contract
- keep sessions instead of deleting them by default
- stop treating local run records as the main history

## Phase 2: EventBridge and workflow tab

- add singleton EventBridge
- add projector layer
- add workflow tab driven by session, message, part, todo, diff, status

## Phase 3: Workflow mode

- add broader root workflow sessions for deliberate multistep tasks
- allow todo updates and subagent activity
- expose child sessions in the UI

## Phase 4: Export layer

- add JSON snapshot export
- add Mermaid export
- keep visualization itself out of scope for this refactor

---

## Non-Goals

- no raw scene graph editor
- no free-form filesystem browser as the main builder model
- no second task orchestration engine on top of OpenCode
- no custom diff or rollback system
- no preview runtime rewrite
- no unbounded global editing as the default for every node

---

## Current Synthesis

The strongest current framing for the next refactor is:

- **node-first authoring**
- **OpenCode-native execution**
- **projected workflow views**

not as:

- **custom builder workflow engine**

The likely target is a builder that feels editor-shaped in the UI while staying
architecturally close to OpenCode:

- authoring tree for structure
- native sessions for execution
- native parts and events for transparency
- native diff and revert for change tracking
- deterministic app validation around the edges
- read-only projections for export and future visualization

If this direction holds up, it gives the repo a cleaner architecture, better
workflow traceability, and a solid foundation for a later visual workflow
builder without creating a parallel system that drifts away from OpenCode.
