# Next Session Handoff

## Current State

The repo now uses the new layer-based template model end to end:

- builder capability model maps to `terrain`, `sky`, `atmosphere`,
  `materials`, `objects`, `effects`, `sounds`, `lights`
- `manifest.ts` and `state.ts` are treated as advanced files
- reusable runtime now lives under `src/lib/library/runtime/*`

## Verified So Far

- `bun run check`

## Next Priority

1. run `bun run build`
2. browser-test `/builder` with:
   - create experience
   - switch visible and advanced files in the rail
   - edit/save/reload in the `Code` tab
   - preview the template test flow
3. after browser validation, update the OpenCode flows to the new layer-aware
   context and prompt wording

## Files To Read First

- [builder.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.ts)
- [builder.server.ts](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.server.ts)
- [builder capability rail](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/components/builder/builder-capability-rail.svelte)
- [template README](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/README.md)
- [library README](/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/README.md)

## Guardrails

- keep route files thin
- keep OpenCode orchestration in `src/lib/opencode/*.server.ts`
- keep direct controls local to each visible layer file
- do not reintroduce a second reusable runtime root
