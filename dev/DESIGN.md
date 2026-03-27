# Design System Reference

Source of truth: `src/app.css`. This document explains the design decisions and
defines how the upcoming builder workspace should be composed.

## Theme architecture

Dark mode is set on `<html class="dark">` in `src/app.html`. This ensures all
portaled content such as select dropdowns, tooltips, sheets, and future builder
overlays inherit dark-mode tokens. Never scope `.dark` to individual component
wrappers.

The `@custom-variant dark` directive targets `&:is(.dark *)`. Token overrides
live in the `.dark {}` block in `app.css`.

## Color tokens (max 10 per theme)

| Token        | Light                 | Dark                  | Purpose                        |
|--------------|-----------------------|-----------------------|--------------------------------|
| `--bg`       | oklch(0.98 0.002 260) | oklch(0.14 0.01 255)  | Page / content background      |
| `--fg`       | oklch(0.21 0.01 260)  | oklch(0.95 0.003 255) | Primary text                   |
| `--surface`  | oklch(1 0 0)          | oklch(0.2 0.01 255)   | Cards, sidebar, popover        |
| `--muted`    | oklch(0.95 0.004 255) | oklch(0.27 0.01 255)  | Subtle backgrounds             |
| `--muted-fg` | oklch(0.55 0.015 255) | oklch(0.72 0.015 255) | Secondary text                 |
| `--line`     | oklch(0.89 0.005 255) | oklch(1 0 0 / 0.1)    | Borders, separators            |
| `--brand`    | oklch(0.28 0.015 255) | oklch(0.92 0.004 255) | Primary actions                |
| `--danger`   | oklch(0.62 0.2 27)    | oklch(0.7 0.17 24)    | Errors, destructive            |
| `--success`  | oklch(0.52 0.14 155)  | oklch(0.65 0.17 155)  | Success states                 |
| `--focus`    | oklch(0.68 0.015 245) | oklch(0.58 0.015 245) | Focus rings                    |

### Contrast rule

The dark-mode lightness gap between `--bg` (0.14) and `--surface` (0.2) must be
at least 0.06. The sidebar inset layout depends on this difference to render
visible rounded corners and the frame effect.

### shadcn token mapping

The `@theme inline` block maps custom tokens to shadcn's token system:

- `--color-background` -> `--bg`
- `--color-sidebar` -> `--surface`
- `--color-primary` -> `--brand`
- `--color-destructive` -> `--danger`

Do not add parallel color scales. Extend the existing 10 tokens only if a
genuinely new semantic color is needed, and remove one in exchange.

## Typography

- Sans: Inter Variable (`@fontsource-variable/inter`)
- Mono: system monospace stack
- No additional fonts

The builder mockups are structural references, not literal typography specs. Do
not introduce a handwritten font to imitate the sketch style.

## Layout classes

| Class        | Purpose                                     |
|--------------|---------------------------------------------|
| `bench-page` | Centered content container, max 78rem       |
| `bench-stack`| Vertical grid, gap 0.75rem                  |
| `bench-grid` | Auto-fit responsive grid, min 18rem columns |
| `bench-row`  | Horizontal flex, centered, wrapping         |
| `bench-hero` | Hero section: flex, space-between           |

Do not create page-specific layout aliases. Use these five primitives.

## Text classes

| Class            | Purpose                        |
|------------------|--------------------------------|
| `bench-title`    | Page heading, clamp 1.9-2.5rem |
| `bench-text`     | Body text, 0.9rem, muted-fg    |
| `bench-label`    | Inline label, bold, fg         |
| `bench-mono`     | Monospace text                 |
| `bench-response` | Code block output              |

Modifiers: `bench-text--success` (brand color), `bench-text--error` (danger).

## Shell classes (workspace bar and brand)

| Class                       | Purpose                                |
|-----------------------------|----------------------------------------|
| `bench-bar`                 | Inset header, flex h-16, border-bottom |
| `bench-bar__inner`          | Inner flex container with padding      |
| `bench-breadcrumb`          | Breadcrumb nav in the bar              |
| `bench-breadcrumb__current` | Current breadcrumb item (bold, fg)     |
| `bench-brand`               | Sidebar brand button overrides         |
| `bench-brand__mark`         | Icon container (2rem square)           |
| `bench-brand__copy`         | Title + subtitle grid                  |

## Sidebar layout

Reference: shadcn-svelte sidebar-07 block.

```text
Sidebar.Provider
  Sidebar.Root variant="inset" collapsible="icon"
    Sidebar.Header (brand)
    Sidebar.Content (nav groups)
    Sidebar.Rail
  Sidebar.Inset
    header.bench-bar (trigger + breadcrumb)
    div.bench-page (page content)
```

The `variant="inset"` gives the content area rounded corners (`rounded-xl`),
margin (`m-2 ml-0`), and shadow. The provider wrapper gets `bg-sidebar` via the
`:has([data-variant=inset])` selector, creating the frame effect.

## Builder workspace composition

The next builder UI should follow the mockup structure, but it must still be
assembled from shared primitives and shadcn-svelte components instead of
page-specific CSS systems.

### Top-level builder surface

Inside `Sidebar.Inset`, the builder should remain a normal page inside
`div.bench-page`. The builder workspace itself should be composed as a
three-pane layout:

1. Left capability rail
2. Center agent panel
3. Right live preview

Use `Resizable` for the major pane split instead of inventing custom drag logic
or bespoke layout helpers.

### Left capability rail

Purpose:

- show builder areas as file-scoped capabilities
- keep canonical order from builder metadata
- expose an add-extension action

Preferred composition:

- `Card`
- `Scroll Area`
- `Button`
- `Tooltip`
- `Badge`
- `Separator`

The rail is structural, not a second app sidebar. Do not duplicate the global
workspace navigation inside it.

### Center agent panel

The agent panel is the primary workspace. It owns two top tabs:

- `Controls`
- `Code`

Use `Tabs` as the canonical switcher. The selected tab changes the interior
surface, not the surrounding pane layout.

#### Controls tab

Preferred composition:

- `Card` for prompt, controls, log placeholder, and versioning placeholder
- `Textarea` for the prompt input
- `Button` for suggested prompt chips and actions
- `Field`, `Label`, `Input`, `Switch`, and `Slider` for generated controls
- `Scroll Area` for overflow sections

Rules:

- default control widget is a slider
- booleans map to `Switch`
- colors may use a dedicated color input inside a standard field row until a
  stronger shared component is justified
- prompt suggestions should be lightweight buttons, not a new custom chip system
- log and versioning boxes are placeholders in the first UI pass and must be
  clearly labeled as non-functional scaffolding

#### Code tab

The code editor lives inside the same agent panel as the second tab. The shadcn
shell should still provide the outer frame, header, file metadata, and optional
file selector. The editor surface itself is the one justified exception where a
specialized third-party component may own the inner rendering.

If a capability maps to multiple files, use a compact file selector above the
editor. Prefer `Tabs` or `Select` depending on how many files are exposed.

### Right live preview

The right pane is a large live rendering surface for the flight experience. It
should reuse the same surface tokens and framing as the rest of the builder. Do
not create a separate visual language for the preview.

The mockup includes a large immersive canvas. The implementation should keep the
preview host inside a shadcn-style frame and reserve custom styling for the
renderer viewport only.

## Badge variants

| Variant       | Visual                             | Use for             |
|---------------|------------------------------------|---------------------|
| `default`     | Primary bg, primary foreground     | Default state       |
| `secondary`   | Muted bg                           | Neutral info        |
| `outline`     | Border only                        | Metadata, tags      |
| `success`     | Green bg (`--success`), white text | Connected, ready    |
| `danger`      | Red bg (`--danger`), white text    | Error, offline      |
| `warning`     | Amber bg (subtle), amber text      | Missing, degraded   |
| `destructive` | Subtle red bg, red text            | Destructive actions |

## Component conventions

- Install shadcn components via `bunx shadcn-svelte@latest add <name>`.
- Prefer shadcn components first for builder UI:
  - `tabs`
  - `card`
  - `textarea`
  - `input`
  - `label`
  - `button`
  - `badge`
  - `tooltip`
  - `separator`
  - `scroll-area`
  - `slider`
  - `switch`
  - `resizable`
- For custom elements, use Bits UI primitives only when shadcn does not provide
  a suitable building block.
- The embedded code editor is the main justified exception to the shadcn-first
  rule. Keep it isolated behind one wrapper component.
- Biome `organizeImports` is disabled for `.svelte` files to prevent Biome from
  converting runtime imports to `import type`.
- After reinstalling shadcn components with `--overwrite`, re-check any manual
  patches such as sidebar-trigger class overrides.

## Anti-patterns

- Do not scope `.dark` to component wrappers.
- Do not create page-specific CSS classes or color variants.
- Do not add Tailwind utilities directly in route or page markup.
- Do not duplicate layout classes with different names.
- Do not create near-duplicate colors.
- Do not add a bespoke builder design system on top of the global one.
- Do not treat the sketch mockup as a literal requirement for font or stroke
  rendering.
- Do not use `import type` for Bits UI primitives rendered in Svelte templates.
