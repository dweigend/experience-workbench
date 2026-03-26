# Repo Instructions

## Defaults

- Chat in German.
- Keep code, filenames, prompts, and commit messages in English.
- Execute the exact requested task. Prefer KISS, clean code, and small incremental changes.
- Keep modules flat and readable. Prefer separation of concerns over large route files.

## Tooling

- Use `bun` for installs, scripts, checks, and builds. Do not use `npm`.
- Prefer `rg` for search.
- Prefer Biome for TypeScript and Svelte formatting or linting when needed.
- Verify with `bun run check`. For larger wiring changes, also run `bun run build`.

## Research

- Read the docs before implementing.
- Use `context7` first for library and framework documentation.
- If `context7` is incomplete, fall back to official docs with web search or Perplexity.
- For `@opencode-ai/sdk`, stay close to the official SDK docs: `https://opencode.ai/docs/sdk/`.

## UI

- Use `shadcn-svelte` components for input controls.
- Do not add Tailwind utility classes directly in route or page markup. Prefer shadcn components and local CSS.
- For `shadcn-svelte` with Tailwind v4, keep `@tailwindcss/vite` enabled in `vite.config.ts`.
- Keep `src/app.css` imported from `src/routes/+layout.svelte`.
- The global design system must stay tiny. Start from the shared primitives in `src/app.css` and reuse them.
- The allowed shared layout classes are `bench-page`, `bench-stack`, `bench-grid`, `bench-row`, and existing shell-specific classes for the workspace bar and brand. Do not add alias classes with the same behavior.
- The allowed shared text classes are `bench-title`, `bench-text`, `bench-label`, `bench-mono`, and `bench-response`. Do not create additional text-tone classes.
- Keep one shared page width and one shared grid primitive. Do not create separate grid classes for forms, cards, tables, or feature areas.
- Keep one sans font and one mono font only.
- Keep the color system at ten colors or fewer per theme, including background, foreground, muted, border, primary, destructive, and sidebar values. Reuse exact values instead of creating near-duplicates.
- Use the shadcn token system as the only color foundation. Do not add parallel custom palettes such as extra `--bench-*` color scales.
- New global classes, tokens, variants, or utilities require a real missing capability. If you add one, remove or merge an old one in the same change.
- Page-specific visual variants are banned by default.
- Custom variants are banned unless required by the underlying component library and there is no simpler native selector.
- Every design change must start by defining or reusing a shared standard first, then adapting feature code to that standard.
- Before merging a UI change, check for duplicate classes, duplicate tokens, duplicate colors, and duplicate layout helpers; merge them instead of keeping aliases.
- When refactoring UI, the success criterion is fewer classes, fewer tokens, fewer variants, and fewer exceptions.

## Architecture

- Keep filesystem discovery, experience scaffolding, and OpenCode execution in separate server modules.
- Reuse `src/lib/opencode/*.server.ts` helpers instead of embedding SDK calls in route files.
- Reuse `src/lib/experiences/*.server.ts` helpers for experience discovery and scaffolding.
- Ignore `src/lib/experiences/template` when listing playable or editable experiences.

## Experiences

- Create new experiences by copying `src/lib/experiences/template`.
- Generate a unique folder name from date, time, and a slug.
- Update manifest metadata after scaffolding.
- Register new experiences in `src/lib/experiences/catalog.ts`.

## OpenCode

- Keep the implementation close to the documented SDK surface.
- Use fresh per-request sessions unless persistence is explicitly required.
- This repo now explicitly requires a persistent local OpenCode runtime per app process for the `/opencode` workspace and provider auth reuse.
- For file edits, drive changes through OpenCode prompts and the SDK workflow instead of adding custom abstractions without need.

## Learnings

- `Sidebar.Inset` already renders a `<main>` element. Do not nest another `<main>` inside shared workspace shells, or hydration can fail due to invalid HTML.
- Keep experience ordering canonical via `src/lib/experiences/catalog.ts`. Discovery helpers for editable experiences must preserve catalog order instead of re-sorting independently.
- When wrapping Bits UI primitives in Svelte components, import them as runtime values, not `import type`, if they are rendered in markup.
- Custom sidebar brand content needs explicit collapsed-state handling; hide text containers when `data-collapsible="icon"` is active.
- Keep local OpenCode provider secrets outside the repo under `.local/`; validate OpenRouter keys before storing them and inject them into the runtime server-side.
- `/opencode` depends on a singleton local OpenCode instance plus a separate OpenRouter smoke test flow. Keep provider auth, validation, storage, and prompt execution in separate server modules.
