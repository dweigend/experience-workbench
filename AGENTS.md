# Repo Instructions

## Defaults

- Chat in German.
- Keep code, filenames, prompts, and commit messages in English.
- Execute the exact requested task. Prefer KISS, clean code, and small incremental changes.
- Keep modules flat and readable. Prefer separation of concerns over large route files.
- No special-case solutions. Always think globally and build uniformly.

## Tooling

- Use `bun` for installs, scripts, checks, and builds. Do not use `npm`.
- Use `bunx shadcn-svelte@latest add <component> --overwrite` to reinstall shadcn components.
- Prefer `rg` for search.
- Prefer Biome for TypeScript and Svelte formatting or linting when needed.
- Biome `organizeImports` is disabled for `.svelte` files (see `biome.json` overrides). Do not re-enable it; Biome cannot detect template-level usage and will break Svelte imports.
- Verify with `bun run check`. For larger wiring changes, also run `bun run build`.

## Research

- Read the docs before implementing.
- Use `context7` first for library and framework documentation.
- If `context7` is incomplete, fall back to official docs with web search or Perplexity.
- For OpenCode research, treat these as the primary sources of truth in this order: `https://opencode.ai/`, `https://opencode.ai/docs/`, and `https://github.com/anomalyco/opencode`.
- For `@opencode-ai/sdk`, stay close to the official SDK docs: `https://opencode.ai/docs/sdk/`.
- Do not treat the archived `opencode-ai/opencode` repository as a primary source. Use it only for historical context when something is missing from the current docs or the current `anomalyco/opencode` codebase.

## UI

### Sidebar layout

- The workspace shell uses `shadcn-svelte` sidebar-07 as the reference block: `Sidebar.Root variant="inset" collapsible="icon"` with `Sidebar.Inset` for the content area.
- The header inside `Sidebar.Inset` follows the sidebar-07 pattern: flat breadcrumb with `Sidebar.Trigger`, `Separator`, and a breadcrumb nav. No sticky positioning, no backdrop-filter.
- `Sidebar.Inset` already renders a `<main>` element. Do not nest another `<main>` inside it.

### Dark mode and theming

- The `.dark` class lives on `<html>` in `src/app.html`. Never set it on individual component wrappers — portaled content (select dropdowns, tooltips, sheets) renders to `<body>` and loses scoped dark classes.
- The `@custom-variant dark` directive in `app.css` targets `&:is(.dark *)`. All dark-mode token overrides go in the `.dark` block in `app.css`.
- Ensure sufficient contrast between `--bg` and `--surface` in dark mode (minimum 0.06 oklch lightness difference). The sidebar inset layout depends on this difference to show rounded corners and frame effect.

### Component rules

- Use `shadcn-svelte` components for input controls. Install via `bunx shadcn-svelte@latest add`.
- For custom interactive elements, use Bits UI primitives directly. Import them as runtime values (`import { X }` not `import type { X }`) when used in Svelte templates.
- Do not add Tailwind utility classes directly in route or page markup. Prefer shadcn components and `app.css` classes.
- For `shadcn-svelte` with Tailwind v4, keep `@tailwindcss/vite` enabled in `vite.config.ts`.
- Keep `src/app.css` imported from `src/routes/+layout.svelte`.

### Design system

- The global design system must stay tiny. Start from the shared primitives in `src/app.css` and reuse them. See `dev/DESIGN.md` for the full design reference.
- The allowed shared layout classes are `bench-page`, `bench-stack`, `bench-grid`, `bench-row`, and existing shell-specific classes for the workspace bar, breadcrumb, and brand. Do not add alias classes with the same behavior.
- The allowed shared text classes are `bench-title`, `bench-text`, `bench-label`, `bench-mono`, and `bench-response`. Do not create additional text-tone classes.
- Keep one shared page width and one shared grid primitive. Do not create separate grid classes for forms, cards, tables, or feature areas.
- Keep one sans font and one mono font only.
- Keep the color system at ten colors or fewer per theme: bg, fg, surface, muted, muted-fg, line, brand, danger, success, focus. Reuse exact values instead of creating near-duplicates.
- Use the shadcn token system as the only color foundation. Do not add parallel custom palettes such as extra `--bench-*` color scales.
- Badge variants map to status semantics: `success` (green), `danger` (red), `warning` (amber), `destructive` (red subtle), `outline`, `secondary`, `default`. Use these instead of creating page-specific badge styles.
- New global classes, tokens, variants, or utilities require a real missing capability. If you add one, remove or merge an old one in the same change.
- Page-specific visual variants are banned by default.
- Custom Tailwind variants are banned unless required by the component library and there is no simpler native selector. The `@custom-variant` blocks at the end of `app.css` are required by Bits UI — do not remove or duplicate them.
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

- OpenCode ground truth for this repo is the current official site, docs, and upstream repository: `https://opencode.ai/`, `https://opencode.ai/docs/`, `https://github.com/anomalyco/opencode`.
- Keep the implementation close to the documented SDK surface.
- Use fresh per-request sessions unless persistence is explicitly required.
- This repo now explicitly requires a persistent local OpenCode runtime per app process for the `/opencode` workspace and provider auth reuse.
- For file edits, drive changes through OpenCode prompts and the SDK workflow instead of adding custom abstractions without need.

## Learnings

- Keep experience ordering canonical via `src/lib/experiences/catalog.ts`. Discovery helpers for editable experiences must preserve catalog order instead of re-sorting independently.
- Custom sidebar brand content needs explicit collapsed-state handling; hide text containers when `data-collapsible="icon"` is active.
- Keep local OpenCode provider secrets outside the repo under `.local/`; validate OpenRouter keys before storing them and inject them into the runtime server-side.
- `/opencode` depends on a singleton local OpenCode instance plus a separate OpenRouter smoke test flow. Keep provider auth, validation, storage, and prompt execution in separate server modules.
- After reinstalling shadcn components (`bunx shadcn-svelte@latest add --overwrite`), re-check any manual patches to those components (e.g. sidebar-trigger class overrides).
