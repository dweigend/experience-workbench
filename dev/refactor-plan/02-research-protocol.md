# Research Protocol

## Purpose

This protocol is mandatory for every agent working from the refactor-plan package.
It exists to keep the refactor grounded in real code, real docs, and real upstream constraints.

## Core Rules

1. Start from local repo truth.
2. Read the relevant existing `dev/*.md` documents before proposing new structure.
3. Use Context7 first for documentation lookup whenever it is available.
4. Use official library and framework documentation as the primary external authority.
5. Use search and upstream sources to capture best practices, not only baseline contracts.
6. Prefer documented primitives over local invention.
7. Record uncertainty explicitly instead of smoothing it over.

## Required Order

Follow this order unless a workstream has a stronger local source of truth.

1. Read the relevant repo files.
2. Read the relevant existing `dev/*.md` notes.
3. Use Context7 first when available.
4. Use official docs immediately after Context7 so final decisions still anchor to primary sources.
5. Use Perplexity and web search to collect best-practice guidance, migration notes, and current ecosystem context.
6. Use upstream GitHub repositories, source files, issues, discussions, and examples when official docs or search results are incomplete.

This means the intended workflow is:

- local repo truth first
- Context7 first for current doc access
- official docs for primary authority
- Perplexity and web search for best-practice expansion
- GitHub for implementation reality and unresolved gaps

## Required Output Format

Every research pass must record findings in these sections:

- Facts
- Decisions
- Open Questions
- Risks
- Ground Truth Sources
- Best Practice Notes

Optional sections when helpful:

- Rejected Options
- Migration Notes
- Validation Tasks

## Repo-First Reading Requirements

Before asking architecture questions, read the code that already exists.

Minimum repo reading patterns by domain:

- experience structure work
  - `src/lib/experiences/*`
  - `src/lib/experiences/template/*`
- OpenCode work
  - `src/lib/opencode/*`
  - `opencode.jsonc`
- UI work
  - `src/lib/components/*`
  - `src/routes/*`
  - `src/app.css`
- navigation and shell work
  - `src/lib/components/workspace-shell.svelte`
  - `src/lib/components/app-sidebar.svelte`
  - `src/lib/navigation/workspace.ts`

## Existing Dev Notes To Read First

Agents must read the relevant source notes before branching out.

Primary notes:

- `dev/tree-based-builder-editor-refactor.md`
- `dev/opencode-native-builder-refactor.md`
- `dev/opencode-first-infrastructure-concept.md`
- `dev/builder-intent-to-module-research.md`
- `dev/BUILDER-WORKSPACE.md`
- `dev/DESIGN.md`

## External Ground Truth Priorities

For every substantial work block, the resulting artifact should ideally retain:

- at least one official documentation reference
- at least one best-practice-oriented reference path, typically discovered via Context7 or search
- at least one GitHub or upstream implementation reference when implementation detail matters

### OpenCode

Primary:

- https://opencode.ai/
- https://opencode.ai/docs/
- https://opencode.ai/docs/sdk/
- https://github.com/anomalyco/opencode

Use these sources for:

- sessions
- tools
- rules
- agents
- skills
- permissions
- formatters
- LSP servers
- MCP servers
- SDK server/event capabilities

Recommended workflow:

- Context7 for topic discovery
- official OpenCode docs for the authoritative contract
- upstream repository for implementation examples and undocumented edges

### Three.js

Primary:

- https://threejs.org/docs/
- https://threejs.org/manual/
- https://threejs.org/manual/en/scenegraph.html
- https://threejs.org/docs/pages/WebGPURenderer.html
- https://github.com/mrdoob/three.js/wiki/Editor-Manual

Use these sources for:

- scene graph concepts
- WebGPU direction
- editor capabilities and limitations
- viewport, selection, and script concepts

Recommended workflow:

- Context7 for topic discovery
- official Three.js docs/manual for the authoritative explanation
- editor wiki and upstream code when editor behavior or tooling patterns matter

## Evidence Standards

Do:

- cite file paths and doc URLs
- separate facts from interpretation
- note when a proposal is an inference
- note when current repo code conflicts with the desired target
- note which source supplied the best-practice guidance

Do not:

- treat historical notes as final if live code contradicts them
- treat archived or secondary sources as equal to official docs
- invent APIs, editor behaviors, or OpenCode concepts without evidence

## When To Use GitHub

Use GitHub when:

- the official docs are incomplete
- the repo needs current upstream implementation context
- issue or PR history clarifies intended behavior
- you need to confirm whether a capability already exists upstream

Do not use GitHub as the first source when official docs already answer the question.

## Decision Logging

When a research pass produces a decision, record:

- decision statement
- why it was chosen
- source files or docs that support it
- migration consequence
- what it rules out

## Risk Logging

At minimum, flag risks in these categories:

- architecture drift
- hidden compatibility assumptions
- context bloat
- validation blind spots
- preview/runtime instability
- UI complexity regression
- partial migration traps

## Review Checklist

Before considering a research pass complete, verify:

- local code was read first
- the relevant `dev/*.md` notes were read
- Context7 was used first when available
- official docs were checked where possible
- Perplexity or web search was used when best-practice context was needed
- GitHub was checked when implementation reality mattered
- findings are separated into facts, decisions, open questions, risks, ground-truth sources, and best-practice notes
- any proposal that changes the filesystem or workflow model includes migration notes
