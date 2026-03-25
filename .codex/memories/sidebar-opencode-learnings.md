# Sidebar And OpenCode Learnings

- `Sidebar.Inset` already renders a `<main>` element. Shared shells must render a neutral container inside it to avoid invalid nested `<main>` markup and hydration failures.
- The canonical experience ordering lives in `src/lib/experiences/catalog.ts`. Any filesystem-based discovery for editing workflows should preserve that order rather than applying an independent alphabetical sort.
- Bits UI primitives must be imported as runtime values in wrapper components whenever the primitive appears in markup. Using `import type` breaks rendering and can take down dependent pages like `src/routes/opencode/+page.svelte`.
- Custom brand/header content inside a collapsed shadcn sidebar needs explicit CSS for `[data-collapsible="icon"]` so text does not leak or clip in icon-only mode.
