# Experience Template Architecture

This folder is the default scaffold for new builder-based experiences.

The architecture is intentionally split into small, focused files so humans and
LLMs can edit one responsibility at a time without touching the whole
experience.

## Core Rules

- Keep each file focused on one responsibility.
- Prefer small helper functions over large mixed files.
- Keep imports, exports, and lifecycle wiring stable.
- If one module grows too large, move details into a flat helper folder with
  the same name, for example `world/*` or `environment/*`.
- Do not create deep folder trees inside an experience.

## File Responsibilities

### `index.ts`

- Re-export the manifest only.
- Do not place runtime logic here.

### `manifest.ts`

- Defines the public experience contract.
- Wires together setup, tick, settings, player updates, and disposal.
- Keep runtime implementation details out of this file.

### `state.ts`

- Defines the mutable runtime state shape.
- Keep it limited to types and state-related hints.

### `parameters.ts`

- Declares editable parameters for the builder and runtime UI.
- No side effects and no scene mutations.

### `player.ts`

- Owns player setup, movement tuning, and input forwarding.
- Do not place terrain, sky, shader, or post-processing logic here.

### `world.ts`

- Owns terrain, chunking, world objects, and world updates.
- Keep atmosphere and lighting logic out of this file.

### `environment.ts`

- Owns sky, fog, sun, ambience, clouds, and similar scene atmosphere.
- Do not place terrain generation or player movement here.

### `settings.ts`

- Maps parameter ids to focused runtime mutations.
- Keep this file as a routing layer, not as a giant logic hub.

### `shaders.ts`

- Owns TSL shader code, material factories, and shader helpers.
- Keep scene orchestration and player logic out of this file.

## TSL Guidance

- Prefer TSL for new materials and shader logic.
- Keep shader code in `shaders.ts` or `shaders/*`.
- If the active runtime still needs a fallback path, keep it close to the TSL
  implementation and document why it exists.

## Shared Snippet Library

- Reusable reference patterns now live under `src/lib/library`.
- Treat that folder as a snippet source, not as live runtime code.
- Promote only proven patterns into the shared library.

## LLM Editing Hints

- Edit only the file that matches the requested responsibility.
- Preserve public exports and function signatures unless the task explicitly
  requires a contract change.
- Avoid broad rewrites when a focused change is enough.
- When adding a new runtime object, update `state.ts` as well.
- When adding a new parameter, update both `parameters.ts` and `settings.ts`.

## Optional Extensions

These modules can be added when the experience grows:

- `postfx.ts`
- `audio.ts`
- `interactions.ts`
- `agents.ts`
- `ui.ts`
- `input.ts`
- `timeline.ts`
- `physics.ts`
- `assets.ts`

Each extension should stay focused and follow the same single-responsibility
rule as the core files.
