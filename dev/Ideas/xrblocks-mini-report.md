# XR Blocks Mini Report

This note summarizes transferable ideas from Google's `xrblocks` project for the Experience Bench.

It focuses on:

- architecture and repo shape
- authoring and preview strategy
- code quality patterns worth copying
- concrete implementation ideas for this repository

## Repository links

- Repo: https://github.com/google/xrblocks/tree/main
- README: https://github.com/google/xrblocks/blob/main/README.md
- Docs: https://xrblocks.github.io/docs/
- Google Research blog: https://research.google/blog/xr-blocks-accelerating-ai-xr-innovation/

## Why this project is interesting

`xrblocks` is not just a rendering library. The stronger lesson is product architecture:

- a tiny authoring surface
- a clear capability system
- a first-class desktop simulator
- a ladder from template to sample to demo
- docs that show both live output and real source

That combination makes it unusually teachable.

## Best practices worth carrying over

## 1. Keep the entrypoint thin

The project repeatedly keeps bootstrapping code minimal and moves behavior into dedicated scene or manager classes.

Examples:

- `templates/0_basic/main.js`
- `templates/1_ui/main.js`
- `templates/1_ui/UIManager.js`

Why this is good:

- easier to scan
- lower prompt surface for AI editing
- clearer ownership boundaries
- fewer accidental cross-cutting changes

Transfer to Experience Bench:

- keep route files thin
- keep preview shell separate from experience-specific controls
- keep OpenCode orchestration separate from experience runtime logic

This aligns with the current repo direction in:

- `src/lib/experiences/README.md`
- `src/lib/opencode/README.md`

## 2. Prefer capability presets over prompt-only knowledge

`xrblocks` exposes small configuration hooks such as `enableUI()`, `enableDepth()`, `enableHands()`, `enableAI()`.

The important pattern is not the exact API. The pattern is:

- capabilities are explicit
- capabilities are composable
- capabilities are visible in code
- capabilities do not live only in documentation or model prompts

Transfer to Experience Bench:

- add scaffoldable experience profiles
- keep them small and typed
- let the builder reference them directly

Examples of likely profiles:

- `basic-world`
- `ui-world`
- `physics-world`
- `ai-assisted-world`

## 3. Treat preview as a product surface, not just an iframe

The strongest UX pattern in `xrblocks` is the simulator.

It gives desktop users:

- instructions
- explicit modes
- visible state
- repeatable interaction behavior

Transfer to Experience Bench:

- the preview should not just "run"
- it should explain controls and preview state
- it should expose reset and debug affordances
- it should make interactions reproducible

This is especially relevant for our current builder preview:

- `src/lib/components/builder/builder-preview-pane.svelte`

## 4. Build a learning ladder, not only a template

`xrblocks` separates:

- `templates/` for clean starting points
- `samples/` for focused patterns
- `demos/` for richer showcase projects

That separation is excellent because it avoids forcing one template to solve every problem.

Transfer to Experience Bench:

- keep the core template small
- add a recipe layer between `template` and fully custom experiences
- curate examples by capability, not by novelty

Suggested local ladder:

1. `template`
2. `recipes`
3. `showcases`

Recipes could cover:

- terrain-first scene
- lighting mood study
- object placement pattern
- audio-reactive pattern
- overlay/control pattern

## 5. Make docs executable

`xrblocks` docs are effective because they connect:

- live preview
- real source
- specific template/sample pages

That is much more useful than passive prose.

Transfer to Experience Bench:

- show reference source next to the editable source
- give each builder capability a canonical example
- keep examples runnable where possible

This would fit well with our current builder split:

- `src/lib/components/builder/builder-agent-panel.svelte`
- `src/lib/experiences/builder.ts`

## Learnings for architecture and code quality

## Small public authoring surface

One reason `xrblocks` feels approachable is that the author-facing abstraction stays small.

You do not need to understand the whole engine before building something useful.

That is a strong reminder for the Experience Bench:

- do not surface every internal concept in the Builder
- keep the builder vocabulary stable
- prefer a few strong primitives over many weak options

## Clear ownership beats cleverness

The repo structure is opinionated:

- templates live in one place
- demos live in one place
- docs live in one place
- runtime options live in one place

That reduces drift.

For this repository, the equivalent is already visible in:

- `src/lib/experiences/README.md`
- `src/lib/opencode/README.md`

The next step is to extend this discipline into:

- recipes/examples
- preview overlays
- capability presets

## Optional packs are healthier than a bloated default

`xrblocks` keeps stronger UI capability in an optional add-on layer instead of forcing everything into the core path.

That is a useful warning for us.

We should avoid:

- one giant scaffold
- one giant manifest
- one giant prompt

We should prefer:

- small base template
- optional capability packs
- explicit reference examples

## What not to copy

Not every pattern from `xrblocks` is a fit here.

Avoid copying these directly:

- global singleton-heavy runtime surface
- client-side secret handling through query params or local storage
- making the default experience template too feature-rich

The current local secret boundary in `.local/` remains the better choice for this project.

## Concrete implementation ideas for this repository

## 1. Add a recipe layer

Create a non-playground authoring layer under the experiences domain:

- `src/lib/experiences/recipes/`

Each recipe should be:

- small
- capability-focused
- builder-reference-friendly
- safe to read but not treated as the canonical default template

Good first recipes:

- `recipe-ui-panel`
- `recipe-lighting-study`
- `recipe-objects-layout`
- `recipe-effects-burst`

## 2. Add capability presets to scaffolding

Extend scaffold metadata with a small preset model.

Possible contract:

```ts
export type ExperienceProfile =
  | "basic-world"
  | "ui-world"
  | "objects-world"
  | "audio-world";
```

This should influence:

- initial file contents
- builder hints
- reference examples

## 3. Add a preview overlay layer

The current preview surface is intentionally minimal. A next step would be a thin overlay with:

- control hints
- preview state
- reset action
- debug mode toggle
- scenario selector later

This should live outside the experience runtime so the preview shell stays stable.

## 4. Add reference examples per builder capability

Every module in `src/lib/experiences/builder.ts` should be able to point at one or more canonical examples.

That would let the builder show:

- current file
- local rules
- canonical reference snippet
- optional recipe link

## 5. Add a didactic docs area in `dev/`

The repo would benefit from a compact internal reference section for:

- capability patterns
- good module boundaries
- example prompts that preserve ownership
- before/after architecture notes

This report can be the starting point.

## Adapted code snippets

The snippets below are adapted from the architectural ideas in `xrblocks`. They are intentionally rewritten for this repository instead of copied verbatim.

## Thin bootstrap + owned manager

Inspired by:

- `templates/1_ui/main.js`
- `templates/1_ui/UIManager.js`

```ts
import { createPreviewRuntime } from "$lib/preview/runtime";
import { ExperiencePreviewController } from "$lib/preview/controller";

const runtime = createPreviewRuntime();
const controller = new ExperiencePreviewController(runtime);

controller.mount();
```

Why it matters:

- entrypoint stays tiny
- preview logic gets a clear home
- testing becomes easier

## Typed capability preset

Inspired by:

- `src/core/Options.ts`

```ts
export type ExperienceProfile =
  | "basic-world"
  | "ui-world"
  | "objects-world";

export function createExperienceProfile(profile: ExperienceProfile) {
  switch (profile) {
    case "ui-world":
      return {
        includeObjects: false,
        includeOverlayControls: true,
        includeAudioHooks: false,
      };
    case "objects-world":
      return {
        includeObjects: true,
        includeOverlayControls: false,
        includeAudioHooks: false,
      };
    default:
      return {
        includeObjects: false,
        includeOverlayControls: false,
        includeAudioHooks: false,
      };
  }
}
```

Why it matters:

- scaffold behavior becomes explicit
- prompts can refer to stable contracts
- generated experiences stay more consistent

## Reference-driven builder guidance

Inspired by:

- `DocsSource.jsx`
- the template/sample docs pages

```ts
export interface BuilderReferenceExample {
  moduleId: ExperienceBuilderModuleId;
  title: string;
  sourcePath: string;
  summary: string;
}
```

Why it matters:

- the builder can teach while editing
- examples stay tied to real files
- docs and tooling drift less

## Preview overlay state

Inspired by:

- simulator instruction and mode indicator patterns

```ts
export interface PreviewOverlayState {
  showHelp: boolean;
  debugEnabled: boolean;
  inputMode: "keyboard" | "pointer";
  canReset: boolean;
}
```

Why it matters:

- preview state becomes inspectable
- future UX can grow without touching every experience

## Suggested first implementation order

1. Add `recipes/` plus one or two canonical examples.
2. Add capability presets to scaffolding and builder metadata.
3. Add preview overlay state and a small non-invasive UI shell.
4. Show one reference example per builder module.

## Sources

Primary sources used for this note:

- https://github.com/google/xrblocks/tree/main
- https://github.com/google/xrblocks/blob/main/README.md
- https://github.com/google/xrblocks/blob/main/templates/README.md
- https://github.com/google/xrblocks/blob/main/templates/0_basic/main.js
- https://github.com/google/xrblocks/blob/main/templates/1_ui/main.js
- https://github.com/google/xrblocks/blob/main/templates/1_ui/UIManager.js
- https://github.com/google/xrblocks/blob/main/src/core/Options.ts
- https://github.com/google/xrblocks/blob/main/src/core/Script.ts
- https://github.com/google/xrblocks/blob/main/docs/docs/manual/Intro.mdx
- https://github.com/google/xrblocks/blob/main/docs/docs/manual/Scripts.md
- https://github.com/google/xrblocks/blob/main/docs/docs/manual/Simulator.mdx
- https://github.com/google/xrblocks/blob/main/docs/docs/manual/UI.mdx
- https://github.com/google/xrblocks/blob/main/docs/docs/DocsSource.jsx
- https://github.com/google/xrblocks/blob/main/docs/docs/samples/SamplesIFrame.tsx
- https://research.google/blog/xr-blocks-accelerating-ai-xr-innovation/

Relevant local context:

- `src/lib/experiences/README.md`
- `src/lib/opencode/README.md`
- `src/lib/experiences/builder.ts`
- `src/lib/components/builder/builder-agent-panel.svelte`
- `src/lib/components/builder/builder-preview-pane.svelte`
