# Next Session Handoff

## Scope

The current session completed the new builder UI shell and the first functional
code-edit loop. The next session should focus on wiring the new UI into the
OpenCode backend so the builder becomes operational instead of mostly
placeholder-driven.

## What Is Already Done

- unified workspace sidebar across `Catalog`, `Builder`, and `OpenCode`
- create/open experience dialog in the builder rail
- builder workstation layout with:
  - left capability rail
  - center `Controls` / `Code` panel
  - embedded preview pane
- collapsible center panel with compact rail mode
- CodeMirror 6 wrapper for the `Code` tab
- module source load/save/discard flow with revision checks
- preview reload after successful code save
- shared side-rail geometry refactor so rail buttons align consistently

## Current Technical State

### Builder UI

- `Controls` tab is still mostly placeholder-driven
- `Code` tab is the only fully functional editing surface today
- preview is embedded through `/play/[id]` and reloads after save

### OpenCode

- local singleton runtime is still the correct foundation
- the new builder chrome is not yet submitting module-scoped OpenCode prompts
- log streaming and checkpoint surfaces are not yet wired

## Recommended Next Session Order

1. Define the backend contract for a builder prompt run.
2. Implement module-scoped prompt execution from the `Controls` tab.
3. Stream run state or poll run state back into the log panel.
4. Introduce a prompt catalog and module-specific presets.
5. Define checkpoint/versioning data for builder saves and prompt runs.
6. Rework the template metadata so controls, prompts, and capability ownership
   derive from stable template contracts.

## Open Architecture Decisions

### 1. Experience Versioning

Problem:

- the overall project must remain one GitHub repository
- nested git repositories per experience are a bad fit

Recommended solution:

- keep one root git repository only
- implement builder versioning as app-managed checkpoints
- store checkpoint artifacts under `.local/` instead of inside `src/`

Suggested checkpoint model:

```text
.local/builder-checkpoints/<experience-id>/<checkpoint-id>/
  manifest.json
  prompts.json
  files/<relative-path>
```

`manifest.json` should capture:

- checkpoint id
- experience id
- created-at timestamp
- triggering action (`manual-save`, `prompt-run`, `template-scaffold`)
- base revision
- changed files

This preserves history semantics without duplicating Git.

### 2. Prompt Catalog

Problem:

- free-text prompting alone is too inconsistent for builder UX
- each module needs different framing and guardrails

Recommended solution:

- add one reusable prompt catalog
- add module-specific presets for each builder capability

Suggested structure:

```text
src/lib/builder-prompts/catalog.ts
src/lib/builder-prompts/modules/*.ts
```

Each module definition should provide:

- default system instruction
- allowed files
- forbidden edit zones
- examples
- recommended user prompt chips

### 3. Template Rework

Problem:

- runtime modules are split well enough for code editing
- builder UI metadata is still too implicit

Recommended solution:

- add explicit builder metadata to the template for:
  - capability ordering
  - parameter ownership
  - prompt ownership
  - optional UI component hooks

This should stay declarative so the Svelte builder UI does not become the place
where architecture rules are reconstructed manually.

## Files To Look At First

- [builder page](/Users/weigend/Documents/GitHub/experience-bench-v3/src/routes/builder/+page.svelte)
- [builder page server](/Users/weigend/Documents/GitHub/experience-bench-v3/src/routes/builder/+page.server.ts)
- [builder panel](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/components/builder/builder-agent-panel.svelte)
- [builder code tab](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/components/builder/builder-agent-code-tab.svelte)
- [builder side rail](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/components/builder/builder-side-rail.svelte)
- [module source server helpers](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/source.server.ts)
- [builder architecture doc](/Users/weigend/Documents/GitHub/experience-bench-v3/dev/VR-EXPERIENCE-BUILDER.md)

## Guardrails For The Next Session

- preserve the one-sidebar model systemwide
- keep one root git repository only
- avoid nested git in experiences
- keep the builder UI capability-oriented, not raw-filesystem-oriented
- keep editor/runtime/orchestration concerns in separate modules
