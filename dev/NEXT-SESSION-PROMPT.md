# Next Session Prompt

Use this prompt as the starting brief for the next session.

```text
Continue from the current fresh-start template baseline in experience-bench-v3.

Goal:
Turn the new template structure into the real builder and library baseline.
Do not redesign the template again from scratch. The reset is already done.

Primary task:
1. Read the current local docs and template files first.
2. Align the builder capability model with the new template files.
3. Decide which files are visible vs advanced-only in the builder.
4. Move reusable runtime code from `src/lib/three` into `src/lib/library`.
5. Start the first real implementation pass for the new template on top of the
   new file boundaries.

Current template structure:
- visible: `terrain.ts`, `sky.ts`, `atmosphere.ts`, `materials.ts`,
  `objects.ts`, `effects.ts`, `sounds.ts`, `lights.ts`
- hidden kernel: `manifest.ts`, `state.ts`
- archived old template: `src/lib/experiences/template_old`

Important constraints:
- Chat in German, code/files/prompts/commits in English.
- Keep the implementation KISS.
- Keep route files thin.
- Keep OpenCode orchestration in `src/lib/opencode/*.server.ts`.
- Keep the shared sidebar shell intact.
- Direct controls should stay local to each visible layer file.
- Do not create a manual central parameter registry.
- Reusable runtime blocks and reference snippets should live under one library
  root: `src/lib/library`.

Required local files to read first:
- `/Users/weigend/Documents/GitHub/experience-bench-v3/dev/NEXT-SESSION-HANDOFF.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/dev/TEMPLATE-REFACTOR-HANDOFF.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/dev/VR-EXPERIENCE-BUILDER.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/README.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/manifest.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/state.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/terrain.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/sky.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/atmosphere.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/materials.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/objects.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/effects.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/sounds.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template/lights.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/template_old`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/builder.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/experiences/discovery.server.ts`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/library/README.md`
- `/Users/weigend/Documents/GitHub/experience-bench-v3/src/lib/three`

Required external references:
- Three.js docs: https://threejs.org/docs/
- Three.js TSL docs/wiki: https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language
- Three.js TSL section: https://threejs.org/docs/#api/en/materials/nodes/NodeMaterial
- Learn Three.js Basics: https://github.com/bobbyroe/learn-three.js-basics

What to do in this session:
1. First inspect the builder module model and propose the exact visible rail
   mapping for the new template files.
2. Then implement the builder/file mapping changes.
3. Then move `src/lib/three` into `src/lib/library` with a clean structure.
4. Then wire the new template imports toward the library.
5. Then implement the first meaningful runtime slices for:
   - terrain
   - sky
   - lights
   - materials
6. Keep the other layer files as structured placeholders if needed.
7. Run `bun run check` and `bun run build` at the end.

Important design rules:
- `terrain.ts` owns topology and ground layout.
- `sky.ts` owns visible sky and celestial backdrop.
- `atmosphere.ts` owns fog, haze, clouds, weather medium.
- `lights.ts` owns actual light objects and shadows.
- `materials.ts` composes and assigns materials; generic material logic belongs
  in the library.
- `objects.ts` owns placed scene content.
- `effects.ts` owns transient/post effects.
- `sounds.ts` owns the audio scene.
- `manifest.ts` and `state.ts` are hidden kernel files.

Avoid:
- reintroducing a second reusable runtime root outside `src/lib/library`
- creating a manual central registry file for controls
- putting generic reusable TSL/material code directly into the template files
- broad prompt-pipeline work before the new template is wired into the builder

Deliverables expected:
- updated builder mapping
- library consolidation plan implemented at least for the moved `three` code
- first real runtime behavior in the new template
- clean summary of what is still placeholder
```
