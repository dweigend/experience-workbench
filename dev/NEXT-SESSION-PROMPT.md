# Next Session Prompt

Use this prompt as the starting brief for the next session.

```text
Continue from the current layer-based builder baseline in experience-bench-v3.

Goal:
Validate the refactor in the browser and then finish the OpenCode integration
for the new builder structure.

Primary task:
1. Read the current local docs and builder/template files first.
2. Run `bun run build`.
3. Browser-test the `/builder` workspace and `/play` preview flows.
4. If the browser flow is good, update the OpenCode functions and prompts to
   the new layer model.
5. Re-run `bun run check` and `bun run build` after the OpenCode changes.

Current builder structure:
- visible: `terrain.ts`, `sky.ts`, `atmosphere.ts`, `materials.ts`,
  `objects.ts`, `effects.ts`, `sounds.ts`, `lights.ts`
- advanced: `manifest.ts`, `state.ts`

Important constraints:
- Chat in German, code/files/prompts/commits in English.
- Keep the implementation KISS.
- Keep route files thin.
- Keep OpenCode orchestration in `src/lib/opencode/*.server.ts`.
- Keep the shared sidebar shell intact.
- Do not add a manual central parameter registry.

Required local files to read first:
- `/Users/weigend/Documents/GitHub/experience-bench-v3/dev/NEXT-SESSION-HANDOFF.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/dev/TEMPLATE-REFACTOR-HANDOFF.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/dev/VR-EXPERIENCE-BUILDER.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.server.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/opencode/builder-v1-context.server.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/opencode/builder-v1-run.server.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/opencode/draft-experience-with-opencode.server.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/components/builder/builder-capability-rail.svelte`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/components/opencode/opencode-builder-tab.svelte`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/README.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/README.md`

Required external references:
- Three.js docs: https://threejs.org/docs/
- Three.js TSL docs/wiki: https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language
- Three.js TSL section: https://threejs.org/docs/#api/en/materials/nodes/NodeMaterial
- Learn Three.js Basics: https://github.com/bobbyroe/learn-three.js-basics

Deliverables expected:
- browser-tested builder flow
- browser-tested preview flow
- OpenCode context and prompt updates for the new visible/advanced layer model
- clean summary of any remaining placeholders
```
