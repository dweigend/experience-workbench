# Experience Bench v3

SvelteKit workspace for building and iterating on local 3D experiences with a project-scoped OpenCode runtime.

## What It Does

- Lists and plays curated experiences from `src/lib/experiences`
- Creates new experiences from the local template scaffold
- Uses a local OpenCode instance to draft and edit experience files
- Stores an OpenRouter API key server-side for the local OpenCode runtime
- Includes an OpenRouter smoke test in `/opencode` to verify provider connectivity

## Stack

- Svelte 5 + SvelteKit 2
- Bun for scripts and package management
- Three.js for 3D experiences
- `@opencode-ai/sdk` for the embedded local OpenCode runtime
- `shadcn-svelte` + local CSS in `src/app.css`

## Getting Started

### Install

```sh
bun install
```

### Run

```sh
bun run dev
```

Open the app, then go to `/opencode` to:

1. Save a valid OpenRouter API key
2. Run the OpenRouter connection test
3. Edit experience files through the local OpenCode runtime

## Commands

```sh
bun run dev
bun run check
bun run build
bun run preview
```

## OpenCode Architecture

The repo does not depend on a globally installed OpenCode setup.

- The app starts a local OpenCode runtime via `@opencode-ai/sdk`
- The runtime is reused as a singleton per server process
- Provider credentials are pushed into the runtime server-side via `client.auth.set(...)`
- OpenCode baseline config lives in `opencode.jsonc`

Relevant files:

- `src/lib/opencode/local-instance.server.ts`
- `src/lib/opencode/run-opencode-prompt.server.ts`
- `src/lib/opencode/test-openrouter-prompt.server.ts`
- `opencode.jsonc`

## Workspace Navigation

Workspace navigation is now centralized and derived from the current pathname.

- `src/lib/navigation/workspace.ts` is the single source of truth for workspace menu items
- `src/lib/components/app-sidebar.svelte` renders that shared navigation and derives the active item from the route
- page routes no longer define their own sidebar menu variants

This prevents route-specific sidebar drift and keeps catalog, OpenCode, and docs entries consistent across the app.

## OpenCode UI Composition

The OpenCode dashboard uses shared presentation wrappers to keep the settings tabs structurally consistent.

- `src/lib/components/opencode/opencode-surface.svelte` wraps the repeated section header, optional aside, and separator pattern
- `src/lib/components/opencode/opencode-table-wrap.svelte` standardizes the table container used across overview, models, integrations, and costs

This keeps UI composition changes centralized instead of duplicating the same section scaffolding in each tab component.

## OpenRouter Credential Handling

OpenRouter is currently the only supported provider in the UI.

- The API key is submitted through `/opencode`
- The key is validated against the OpenRouter key endpoint before storage
- The key is stored locally in `.local/opencode/openrouter-auth.json`
- `.local/` is gitignored and the credential file is written with restrictive permissions
- The raw key is never returned to the browser after submission

This is a local developer workflow. The key is protected from accidental client exposure, but it is not encrypted at rest.

## Project Structure

```text
src/lib/experiences/        experience catalog, template, discovery, scaffold
src/lib/navigation/         shared workspace navigation model
src/lib/opencode/           local OpenCode runtime, auth, validation, prompts
src/routes/                 SvelteKit pages and server actions
opencode.jsonc              committed OpenCode baseline config
```

## Notes

- Use `bun`, not `npm`
- Run `bun run check` after changes
- For larger wiring changes, also run `bun run build`
- `src/lib/experiences/template` is scaffolding only and should not be listed as a playable experience
