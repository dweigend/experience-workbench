# Library Root

This folder is the shared home for reusable runtime blocks and small reference
snippets that can be composed by experience files without coupling the library
back to any single experience.

## Purpose

- Keep reusable runtime code under one library root.
- Keep reference snippets close to the same terminology as the builder.
- Reuse the same file ownership language as the template:
  `terrain`, `sky`, `atmosphere`, `materials`, `objects`, `effects`,
  `sounds`, `lights`, plus `kernel` for hidden runtime helpers.

## Rules

- The library may contain both runtime-ready blocks and reference snippets.
- Runtime-ready blocks and snippets must stay clearly separated by folder.
- The library must never import from `src/lib/experiences/*`.
- Prefer the library when logic is reusable across experiences.
- Prefer one file per focused building block.
- Keep snippet metadata close to the snippet file.

## Snippet Types

- `terrain`
- `sky`
- `atmosphere`
- `materials`
- `objects`
- `effects`
- `sounds`
- `lights`
- `kernel`
- `interactions`
- `agents`
- `ui`
- `input`
- `timeline`
- `physics`
- `assets`

## Expected Growth Path

1. Keep reusable runtime in `src/lib/library/runtime/*` and avoid reviving legacy runtime roots.
2. Add new snippets only after a real builder run proves they are useful.
3. Prefer the visible-layer vocabulary whenever a snippet maps to a builder file.
4. Use `kernel` only for hidden runtime helpers that should not become a
   user-facing builder surface.

## Relationship To Experiences

- Experience files in `src/lib/experiences/*` are composition roots.
- Library files stay generic and reusable.
- If a utility becomes experience-specific, move it out of the library.
- If an experience file grows reusable logic, move that logic into the library.
