# Snippet Library

This folder is the new bottom-up library for reusable experience building
blocks.

## Purpose

- Keep reusable building blocks in one shared home.
- Start with small, trustworthy examples instead of carrying over legacy code.
- Preserve the snippet principle: one file, one focused pattern, one clear job.
- Absorb reusable runtime blocks that still live outside the library.

## Rules

- The library may contain both runtime-ready blocks and reference snippets.
- Runtime-ready blocks and snippets must stay clearly separated by folder.
- Prefer TSL-first patterns for shader and material examples.
- Keep each snippet narrow enough to be injected as scoped context for OpenCode.
- Store one snippet per file.
- Name files with the `.snippet.ts` suffix.

## Types

- `shaders`
- `world`
- `player`
- `environment`
- `postfx`
- `audio`
- `interactions`
- `agents`
- `ui`
- `input`
- `timeline`
- `physics`
- `assets`

## Expected Growth Path

1. Move the remaining reusable `src/lib/three` runtime blocks into the library.
2. Add small, high-trust snippets after they prove useful in real builder runs.
3. Keep metadata close to the snippet so folder scanning stays automatic.
4. Promote only battle-tested patterns into the library.
