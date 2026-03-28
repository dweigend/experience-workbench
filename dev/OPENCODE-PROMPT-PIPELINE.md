# OpenCode Prompt Pipeline

## Purpose

This document defines the target prompt pipeline for the builder workspace.
It is intentionally an architecture and test document, not a finished
implementation spec. The next implementation phase should be developed and
tested interactively instead of being pushed through in one large blind change.

## Why The Current Flow Is Not Enough

The repo already has:

- a persistent local OpenCode runtime per app process
- provider auth reuse
- saved runtime settings
- a basic synchronous session prompt path

The repo does not yet have:

- async builder runs
- live event streaming into the builder
- explicit `new prompt` vs `follow-up prompt`
- scoped multi-file editing
- generated reference context
- model-aware prompt shaping

The current path in `edit-experience-module-with-opencode.server.ts` wraps the
user prompt in a simple single-file instruction and forwards it through
`run-opencode-prompt.server.ts`. That is a useful bootstrap, but it is too thin
for a reliable capability-oriented builder.

## External Surface Confirmed During Research

The following points were validated against the official OpenCode docs and the
installed `@opencode-ai/sdk@1.3.2` package.

### Session APIs

The SDK exposes:

- `client.session.create()`
- `client.session.prompt()`
- `client.session.promptAsync()`
- `client.session.diff()`

`promptAsync()` is the key method for the builder because it returns
immediately and is meant to be paired with the global event stream.

### Event stream

The SDK exposes:

- `client.event.subscribe()`

The server documentation describes this as the global SSE endpoint
`GET /global/event`.

Relevant event types confirmed in the SDK type definitions:

- `message.part.delta`
- `message.part.updated`
- `session.status`
- `session.diff`
- `session.error`
- `session.idle`
- `permission.asked`
- `permission.replied`

For the builder MVP, the first four are the most important.

### Structured output

The SDK supports structured output on `session.prompt()` via `body.format`.
The official SDK docs explicitly document:

- `type: "text"`
- `type: "json_schema"`

The repo already stores response-format-related settings, but the current runner
does not yet map those settings into the actual prompt request.

### Corroborating public examples

Public OpenCode-based clients such as `different-ai/openwork` explicitly
describe a UI architecture that subscribes to the OpenCode SSE event stream and
renders session progress from streamed events. This matches the SDK direction
and confirms that event-driven UI integration is the intended path.

## Builder Design Principles

### 1. Fresh context by default

Every new request should start from a fresh session unless the user explicitly
chooses a follow-up.

### 2. Follow-ups are explicit

A follow-up prompt is not just another textbox submit. It means:

- reuse the active OpenCode session
- keep the capability scope
- keep the accumulated assistant context for that run thread

### 3. Scope must be richer than single-file

The builder needs a scope contract with three categories:

1. `primary target`
2. `helper targets`
3. `reference context`

This keeps the model flexible enough to make useful edits while still limiting
the blast radius.

### 4. Context must be assembled, not dumped

The model should receive only the files and summaries needed for the current
capability. This includes generated manifests for library areas instead of full
folder dumps.

### 5. The user should not manage model-specific prompt quirks

The builder UI should stay simple. Model-specific prompt framing and option
mapping belong in backend profile data.

## Proposed Runtime Contract

## Builder run kinds

Two run kinds should exist in the backend contract:

### `new`

- create a fresh OpenCode session
- assemble a fresh context pack
- submit the initial prompt
- register a new local builder run record

### `follow_up`

- look up the active session for the selected experience + capability
- verify the capability scope still matches
- append the next prompt to the same session
- keep the log and diff stream attached to the same run thread

## Effective run input

Each builder run should resolve these fields before talking to OpenCode:

- `experienceId`
- `moduleId`
- `runKind`
- `prompt`
- `primaryTarget`
- `helperTargets`
- `referenceContext`
- `modelProfile`
- `runtimeSettings`

The backend, not the Svelte component, should compute this final payload.

## Context pack model

The target context pack should be assembled in layers.

### Layer 1: system scaffold

Stable builder rules:

- what capability is being edited
- allowed edit targets
- forbidden targets
- style and architectural constraints

### Layer 2: model profile

Per-model backend guidance:

- capability flags
- structured output strategy
- verbosity / reasoning defaults
- multimodal support
- optional prompt wording variants

### Layer 3: editable targets

Files the model is allowed to change:

- one primary file
- optional helper files

### Layer 4: reference context

Read-only support material:

- experience README
- generated library manifests
- selected neighboring files
- module metadata

## Proposed Event Flow

### Start

1. builder creates or reuses a session
2. builder subscribes to the global event stream if not already connected
3. builder submits `promptAsync()`

### During run

The UI filters streamed events by `sessionID` and maps them into the selected
run view.

Important mappings:

- `message.part.delta`
  append streamed assistant text
- `session.status`
  show `busy`, `retry`, `idle`
- `session.diff`
  update changed-file information
- `session.error`
  surface a run error state
- `permission.asked`
  reserved for later, but should not be ignored in the design

### Completion

Completion should be treated as a state transition, not as the first moment the
UI learns about the run.

On `session.idle`:

- fetch final diff if needed
- refresh module source
- refresh preview
- persist builder run metadata

## First Implementation Slice

The first implementation slice should stay narrow and testable.

### In scope

- backend builder run service
- session store for `new` vs `follow_up`
- async event reader for one selected builder run
- live log panel fed by SSE events
- changed-file and status reporting
- refresh source and preview on completion

### Out of scope

- fully automatic checkpoint restore
- broad multi-capability session orchestration
- model profile optimization beyond one basic registry
- automatic README edits

## Testing Strategy

This phase should be built and tested together, not shipped as a large hidden
change.

### Manual test matrix

1. start a `new` prompt on one capability
2. confirm streamed text appears incrementally
3. confirm `session.status` transitions render correctly
4. confirm changed files remain inside the allowed scope
5. run a `follow_up` prompt on the same capability
6. confirm the session is reused
7. switch capability and confirm a new session is created instead of reusing the
   previous one
8. confirm preview and code tab refresh after completion

### Failure cases to check early

- missing provider auth
- OpenCode session errors
- event stream disconnects
- unexpected edits outside the allowed file set
- stale follow-up session bound to the wrong capability

## Planned Repo Modules

These are the likely modules for the first implementation pass.

- `src/lib/opencode/builder-run.server.ts`
- `src/lib/opencode/builder-session-store.server.ts`
- `src/lib/opencode/builder-context.server.ts`
- `src/lib/opencode/model-profiles.ts`

These modules should keep orchestration, context assembly, and profile logic out
of route files.

## Sources

Official docs:

- `https://opencode.ai/docs/sdk/`
- `https://opencode.ai/docs/server/`
- `https://opencode.ai/docs/plugins/`
- `https://opencode.ai/docs/models`

Corroborating public repo:

- `https://github.com/different-ai/openwork`

Local SDK inspection:

- `node_modules/@opencode-ai/sdk/dist/gen/sdk.gen.d.ts`
- `node_modules/@opencode-ai/sdk/dist/gen/types.gen.d.ts`
- `node_modules/@opencode-ai/sdk/dist/v2/gen/sdk.gen.d.ts`
- `node_modules/@opencode-ai/sdk/dist/v2/gen/types.gen.d.ts`
