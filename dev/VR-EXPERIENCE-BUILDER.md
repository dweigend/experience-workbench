# VR Experience Builder

## Goal

The `/builder` workspace is the capability-oriented editing surface for
experience development. It should speak the same language as the template:
visible creative layer files first, advanced kernel files second.

## Active Builder Model

Visible rail entries:

- `Terrain`
- `Sky`
- `Atmosphere`
- `Materials`
- `Objects`
- `Effects`
- `Sounds`
- `Lights`

Advanced rail entries:

- `Manifest`
- `State`

Rules:

- the rail is not a filesystem browser
- the default target for a new scaffold is `Terrain`
- library files never appear as direct builder targets

## Current UI Shape

- left capability rail
- central panel with `Controls` and `Code`
- embedded preview pane

The current `Controls` tab still acts mainly as the builder run surface. Keep
the architecture KISS and improve it incrementally instead of inventing a
parallel control registry.

## OpenCode Contract

OpenCode runs should stay file-scoped.

Each run should know:

1. the selected target file
2. whether that file is `visible` or `advanced`
3. the read-only context bundle for that file

Visible layer targets should usually receive:

- `README.md`
- `manifest.ts`
- `state.ts`
- optional extra references from settings

Advanced targets should stay possible, but they must remain clearly secondary
in the UI.

## Browser Validation Checklist

1. open `/builder`
2. switch between visible layer entries
3. switch to `Manifest` and `State`
4. verify the code editor loads and saves the correct file each time
5. verify the preview still opens the selected experience
6. verify the template test flow still plays

## Next Technical Step

After the browser flow is verified, update the remaining OpenCode prompt and
draft helpers so they no longer mention the removed old file model.
