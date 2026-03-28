# Template Refactor Handoff

## Status

The template refactor is now the active baseline.

- active scaffold: [template](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template)
- shared library root: [src/lib/library](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library)

The old archive is no longer part of the intended architecture and should stay
deleted.

## Active Builder Model

Visible files:

- `terrain.ts`
- `sky.ts`
- `atmosphere.ts`
- `materials.ts`
- `objects.ts`
- `effects.ts`
- `sounds.ts`
- `lights.ts`

Advanced files:

- `manifest.ts`
- `state.ts`

The builder rail should always prefer the visible files first. New scaffolds
should open on `terrain`.

## Dependency Rules

- `manifest.ts` may import visible layer files.
- visible layer files may import `state.ts`, `three`, and `src/lib/library/*`.
- visible layer files must not import other visible layer files.
- `src/lib/library/*` must not import from `src/lib/experiences/*`.
- hidden locomotion or kernel helpers belong in `manifest.ts`, `state.ts`, or
  `src/lib/library/runtime/*`, not in a visible builder file.

## Library Direction

The reusable runtime root is now `src/lib/library/runtime/*`.

Important active blocks:

- [flight-player.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/runtime/player/flight-player.ts)
- [heightmap.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/runtime/world/heightmap.ts)
- [terrain-manager.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/runtime/world/terrain-manager.ts)
- [checker-ground.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/runtime/materials/checker-ground.ts)

`src/lib/three` should stay gone.

## Remaining Work

1. browser-test the builder and preview flows against the new capability model
2. update OpenCode prompts and context assembly to the new layer list
3. decide whether the `Controls` tab should stay prompt-first or become a mixed
   prompt-plus-live-controls surface
