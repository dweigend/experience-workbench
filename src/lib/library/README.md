# Snippet Library

This folder is the new bottom-up reference library for reusable experience
patterns.

## Purpose

- Keep reusable building blocks outside the live experience runtime.
- Start with small, trustworthy examples instead of carrying over legacy code.
- Preserve the snippet principle: one file, one focused pattern, one clear job.

## Rules

- Snippets are reference material, not auto-imported runtime code.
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

1. Add small, high-trust snippets after they prove useful in real builder runs.
2. Keep metadata close to the snippet so folder scanning stays automatic.
3. Promote only battle-tested patterns into the library.
