# Experience Workbench

SvelteKit workspace for building, previewing, and iterating on local 3D
experiences with a project-scoped OpenCode runtime.

> [!WARNING]
> This project is still **work in progress**.
> Expect rough edges, incomplete workflows, and bugs.
> The current system is usable for local iteration, but it is **not yet fully stable or production-ready**.
> This repository is intentionally experimental and still evolving quickly.

## About

Experience Workbench is an experimental environment built on top of OpenCode to
edit and iterate on 3D experiences.

The core idea is to split a 3D experience into multiple logical parts such as
terrain, sky, atmosphere, materials, objects, effects, sounds, and lights, and
to edit those parts individually instead of treating the entire experience as
one large context block.

The goal is more efficient context management for AI-assisted editing. In
practice, that means smaller and cheaper models can work on focused slices of a
3D experience more effectively while still helping build interesting results.

This project is highly experimental and still work in progress.

## Project Context

Part of the **Neural Flight Project** between **HTW Berlin** and the
**Futurium Lab**.

## 🚧 Status

- Builder and OpenCode flows are still evolving.
- Stability, editor ergonomics, and prompt workflow quality still need work.
- Treat the repository as an active development workspace, not a finished
  product release.

## 🗺️ Next Steps

### Editor Experience

- [ ] Improve the in-app editor workflow and overall editing ergonomics
- [ ] Reduce friction between builder controls, code editing, and live preview
- [ ] Make the editing surface more reliable for repeated iteration sessions

### Prompt Workflow

- [ ] Improve prompt management for builder and OpenCode workflows
- [ ] Add a clearer way to organize, reuse, and evolve prompts over time
- [ ] Expand the built-in prompt optimization flow so prompts can be refined
  before execution

### OpenCode Capabilities

- [ ] Allow OpenCode-driven layers to install and use libraries when the
  workflow requires them
- [ ] Keep that capability constrained and observable so local runs stay
  debuggable
- [ ] Improve runtime controls for model behavior, especially for smaller
  models

### Stability And Performance

- [ ] Reduce stability issues across the builder, preview, and OpenCode flows
- [ ] Improve prompt execution reliability and error recovery
- [ ] Add better tuning options for small-model responsiveness and performance

## What It Is Supposed To Do

- Lists curated experiences from `src/lib/experiences/catalog.ts`
- Previews runnable experiences through the `/play/[id]` runtime shell
- Scaffolds new experiences from `src/lib/experiences/template`
- Uses a local OpenCode runtime to draft and edit experience files
- Splits experience editing into logical modules so each part can be worked on
  in isolation
- Stores and validates an OpenRouter API key server-side for local prompts
- Provides a dedicated `/opencode` workspace for runtime and provider settings

## Stack

- Svelte 5 + SvelteKit 2
- Bun for package management and scripts
- Three.js for 3D runtime code
- `@opencode-ai/sdk` for the embedded local OpenCode runtime
- `shadcn-svelte` + shared tokens in `src/app.css`

## Reference Docs

- `dev/DESIGN.md`
  Global design system, layout primitives, and UI guardrails
- `dev/BUILDER-WORKSPACE.md`
  Builder workspace model, preview boundary, and single-file edit flow
- `src/lib/experiences/README.md`
  Experience catalog, scaffold, discovery, source, and preview architecture
- `src/lib/opencode/README.md`
  Local OpenCode runtime, settings, auth, and prompt orchestration
- `src/lib/library/README.md`
  Shared runtime/snippet library conventions

## Installation And Setup

### 1. Install Dependencies

```sh
bun install
```

### 2. Start The App

```sh
bun run dev
```

### 3. Open The Local Workspace

Open the app in the browser and go to `/opencode`.

### 4. Configure OpenCode Access

1. Save a valid OpenRouter API key.
2. Run the OpenRouter smoke test.
3. Review the local runtime settings if needed.

### 5. Start Editing Experiences

1. Open `/builder`.
2. Create a new experience from the template or select an existing one.
3. Edit one logical module at a time.
4. Preview the result in `/play/[id]`.

## Commands

```sh
bun run dev
bun run check
bun run build
bun run preview
```

## Architecture Overview

This system has three main parts:

- **Experience layer**
  Manages templates, catalog metadata, filesystem discovery, and runtime-safe
  loading of experiences.
- **Builder layer**
  Lets the app work on one logical experience module at a time instead of one
  large undifferentiated codebase.
- **OpenCode layer**
  Runs the local OpenCode runtime, stores provider configuration, and executes
  prompts for drafting and editing.

Key modules:

- `src/lib/experiences/*` for catalog, scaffold, source access, and runtime loading
- `src/lib/opencode/*` for local runtime, auth, settings, prompt execution, and builder orchestration
- `src/routes/builder/*`, `src/routes/opencode/*`, and `src/routes/play/[id]/*` for the UI entry points

## Local Runtime And Credential Model

The repository does not depend on a globally installed OpenCode setup.

- The app starts a local OpenCode runtime via `@opencode-ai/sdk`
- The runtime is reused as a singleton per app process
- Provider auth is pushed into the runtime server-side with `client.auth.set`
- Baseline runtime config lives in `opencode.jsonc`
- OpenRouter credentials are stored locally under `.local/opencode/`

This is a local developer workflow. The raw API key is not sent back to the
browser after submission, but local secrets are not encrypted at rest.

## Project Structure

```text
src/lib/components/          app shell, builder, OpenCode, and shared UI
src/lib/experiences/         catalog, scaffold, discovery, source, runtime
src/lib/library/             reusable snippets and runtime building blocks
src/lib/navigation/          shared workspace navigation model
src/lib/opencode/            local runtime, auth, settings, prompts, usage
src/routes/                  SvelteKit pages and server actions
dev/                         design and workspace reference docs
opencode.jsonc               committed OpenCode baseline config
```

## Push Checklist

- Use `bun`, not `npm`
- Run `bun run check` after changes
- Run `bun run build` for larger wiring changes
- Keep `src/lib/experiences/template` scaffold-only
- Keep `src/lib/opencode/*.server.ts` as the home for OpenCode orchestration
