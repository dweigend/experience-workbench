# Experiences Architecture

This folder owns the local experience lifecycle: catalog metadata, filesystem
discovery, template scaffolding, builder file access, and preview-safe runtime
loading.

## Responsibilities

- `catalog.ts`
  Shell-safe experience metadata for routing, navigation, and selection
- `discovery.server.ts`
  Filesystem discovery for experience folders and editable files
- `scaffold.server.ts`
  Template copy flow plus catalog registration for new experiences
- `source.server.ts`
  Read/write helpers with optimistic revision checking for builder edits
- `builder.ts`
  Canonical builder module definitions and grouping
- `builder.server.ts`
  Server-friendly builder workspace projections
- `runtime.ts`
  Lazy preview runtime imports and normalized preview errors
- `template/`
  Source template for new experiences; never list it as a playable experience

## Key Rules

- Keep shell-safe metadata separate from executable runtime imports.
- Keep filesystem discovery, scaffold creation, and file source access in
  separate modules.
- Preserve canonical experience ordering from `catalog.ts`.
- Treat `template/` as scaffold input only.
- Prefer single-file builder edits over broader orchestration.

## Typical Flows

### Create a new experience

1. `scaffold.server.ts` copies `template/` into a timestamped directory.
2. `manifest.ts` placeholders are replaced with the requested metadata.
3. `catalog.ts` receives a new auto entry.

### Open an experience in the builder

1. `discovery.server.ts` lists the existing files on disk.
2. `builder.ts` maps files to canonical module ids.
3. `source.server.ts` reads and writes the selected file.

### Preview an experience

1. `catalog.ts` provides shell-safe metadata.
2. `routes/play/[id]/+page.ts` validates the requested experience id.
3. `runtime.ts` lazy-loads the executable `index.ts` module inside the preview
   boundary.

## Boundaries

- `src/lib/library/*` may be reused by experiences, but must never import from
  `src/lib/experiences/*`.
- Route files should stay thin and delegate discovery, scaffold, and source
  logic to this folder.
