# Editor Views And Elements

## Purpose

This document is the mockup briefing for the new editor workspace.
It is not an agent owner document. It is a design and communication artifact that can be used to create
wireframes, mid-fidelity layouts, or high-fidelity mockups.

The document describes:

- the target editor views
- the recurring layout zones
- the recurring UI elements
- the key states and transitions
- the guardrails that keep the new UI aligned with the product strategy

## Product Goal

The new editor should feel like a focused authoring workspace for local 3D experiences, not like:

- a generic file manager
- a generic prompt app
- a generic free-form Three.js scene editor
- a larger version of the current builder rail

The product target is:

- semantic tree-based authoring
- OpenCode-native execution and context
- live preview and review surfaces
- assistive editor and inspector behaviors
- clear project ownership and workflow traceability

## UX Principles

1. Selection is semantic before it is file-based.
2. Files and folders are the real source of truth.
3. The workspace must always show what is selected, what is running, and what changed.
4. OpenCode activity should feel native to the workspace, not bolted on.
5. Preview and validation are first-class, not afterthoughts.
6. The editor should invite deeper work without overwhelming first contact.
7. The UI should preserve the strongest current shell and preview qualities while removing old builder clutter.

## Global Shell Structure

The global shell should remain close to the current `workspace-shell` plus `sidebar-07` pattern:

- app sidebar on the left
- inset main workspace
- top bar with trigger and breadcrumb
- one primary page content area

Inside the new authoring workspace, the main composition should be:

- left: authoring tree and project navigation
- center: viewport and/or code workspace
- right: inspector and workflow status
- bottom or side-attachable utility surfaces:
  - problems
  - console
  - session activity
  - diff/review

## Main Views

### 1. Workspace Empty State

Purpose:

- communicate that no project is currently selected
- offer the correct create/open actions
- avoid the old implicit auto-open behavior

Primary task:

- start a new authoring session intentionally

Dominant area:

- central empty-state panel

Persistent:

- global sidebar
- header bar

Contextual:

- recent projects
- create/open shortcuts

Primary actions:

- create project
- open existing project

Replaces:

- old builder auto-open default state

### 2. Project Open/Create Flow

Purpose:

- select an existing experience or scaffold a new one

Primary task:

- enter the new editor with a valid project context

Dominant area:

- modal, sheet, or dedicated centered panel

Persistent:

- recent projects
- filesystem-aware project metadata

Contextual:

- template type
- scaffold preview
- project naming and location rules

Primary actions:

- create
- open

Secondary actions:

- duplicate from existing structure
- cancel

### 3. Main Editor Workspace

Purpose:

- primary day-to-day authoring surface

Primary task:

- inspect, edit, preview, and coordinate work on the selected node

Dominant area:

- viewport by default, with strong adjacent tree and inspector

Persistent:

- project selector
- authoring tree
- current node title and path
- status strip for runtime/model/session state
- inspector entry point
- workflow entry point

Contextual:

- node-local tools
- node warnings
- recommended actions

Primary actions:

- select node
- edit node
- run task
- inspect preview

Replaces:

- old left capability rail and split builder agent panel

### 4. Node Detail View

Purpose:

- focus on one semantic node as the authoring unit

Primary task:

- understand ownership, related files, references, state, and allowed operations

Dominant area:

- node overview and inspector stack

Persistent:

- node identity
- node kind
- file/folder path
- references
- validation profile

Contextual:

- recommended skills
- related sessions
- last changed files

Primary actions:

- open code
- inspect in viewport
- run targeted edit
- run workflow

### 5. Code View

Purpose:

- inspect or edit the selected node's primary and related files

Primary task:

- make or review code changes in context of the selected node

Dominant area:

- code editor frame

Persistent:

- selected node context
- file switcher when needed
- validation state
- runtime/model indicators

Contextual:

- references
- diff markers
- session attachments

Primary actions:

- open primary file
- switch related file
- ask OpenCode to edit
- review diff

Replaces:

- old builder code tab as a separate panel mode

### 6. Preview And Runtime View

Purpose:

- show the live result of the current project and selected node

Primary task:

- validate visible behavior and spatial context

Dominant area:

- viewport frame

Persistent:

- preview canvas/iframe frame
- runtime health
- camera or selection context

Contextual:

- overlays
- selection highlight
- warnings

Primary actions:

- focus selected node
- refresh runtime
- inspect runtime error

### 7. Validation, Problems, And Console View

Purpose:

- make validation and diagnostics tangible

Primary task:

- understand whether the last change is structurally, statically, and runtime valid

Dominant area:

- tabbed or segmented utility pane

Persistent:

- counts for problems, warnings, and runtime issues

Contextual:

- stack traces
- shell output
- validation checkpoints

Primary actions:

- jump to problem
- rerun validation
- open related diff

### 8. Session And Run Activity View

Purpose:

- expose OpenCode-native workflow history

Primary task:

- understand what the active or recent session did

Dominant area:

- session timeline or activity feed

Persistent:

- session status
- current model/provider
- active child tasks if any

Contextual:

- messages
- tool calls
- permission requests
- changed files

Primary actions:

- inspect session
- jump to changed file
- open review

### 9. Review, Diff, And Revert View

Purpose:

- inspect changes before or after acceptance

Primary task:

- review what changed and recover safely if needed

Dominant area:

- diff surface

Persistent:

- changed file list
- revert action
- validation summary

Contextual:

- inline comments
- grouped diffs by node or session

Primary actions:

- accept
- revert
- reopen workflow

### 10. Settings, Provider, Model, And Runtime View

Purpose:

- configure the underlying OpenCode and runtime environment without breaking authoring focus

Primary task:

- manage runtime, provider, model, skills, and integration settings

Dominant area:

- settings content panel

Persistent:

- runtime status
- provider status
- selected model

Contextual:

- advanced settings
- integration toggles
- validation messages

Primary actions:

- save settings
- test provider
- inspect runtime status

Replaces:

- old split between `OpenCode` settings and a separate file editor page

### 11. Permission, Question, And Approval States

Purpose:

- surface moments where execution is waiting for guidance or approval

Primary task:

- unblock the current workflow with confidence

Dominant area:

- modal, tray, or workflow status panel

Persistent:

- waiting reason
- affected files or actions

Contextual:

- rationale
- requested scope
- risk summary

Primary actions:

- approve
- deny
- revise request

### 12. Error, Offline, And No-Runtime States

Purpose:

- keep failure understandable and contained

Primary task:

- recover without losing orientation

Dominant area:

- focused error state inside the affected surface

Persistent:

- project context
- affected subsystem

Contextual:

- retry hints
- logs
- dependency status

Primary actions:

- retry
- inspect details
- return to safe state

## Recurring UI Elements

The mockups should inventory these recurring elements explicitly.

### Global

- app sidebar
- breadcrumb/header bar
- project or experience selector
- runtime/model/provider indicators

### Authoring

- authoring tree
- node toolbar
- node metadata header
- related files list
- recommended actions

### Viewport

- viewport frame
- selection overlay
- status overlay
- camera/focus controls

### Inspector

- inspector sections
- node properties
- validation summary
- recommended skills and actions

### Code And Workflow

- code editor frame
- prompt/task entry
- workflow status panel
- session timeline
- diff/revert actions

### Diagnostics

- validation badges
- problems list
- console/log output
- runtime error state

### Generic States

- loading
- empty
- success
- warning
- error
- blocked/waiting

## Questions Every Mockup Must Answer

For every view, the mockup pass should answer:

1. What is the primary user task?
2. Which area is visually dominant?
3. What stays visible at all times?
4. What appears only in context?
5. Which actions are primary, secondary, and destructive?
6. Which data is coming from tree selection, OpenCode, preview, or runtime state?
7. Which old builder pattern is being intentionally replaced?

## States And Transitions

The mockup package should explicitly cover:

- no project -> open/create -> active workspace
- idle node -> targeted edit -> validating -> review -> accepted
- idle node -> workflow mode -> subtask activity -> review
- runtime healthy -> runtime degraded -> runtime error
- settings disconnected -> provider connected -> runtime ready
- selected node changes -> inspector/code/viewport update

## Responsive Behavior

The product remains desktop-first.

Required responsive rules:

- left tree may collapse into a drawer or narrow rail
- right inspector may become a tabbed or bottom sheet surface
- utility panes may stack below the main workspace
- viewport must remain legible and not become a tiny afterthought
- no mobile-first redesign is required for this planning phase

## Visual Guardrails

Mockups must honor `dev/DESIGN.md`:

- keep the shared shell and inset layout language
- keep the small token set and shared layout primitives
- do not invent a parallel builder-only design system
- preserve dark-mode correctness through global tokens
- keep preview framed inside the shared visual language

## Explicit Non-Goals

The mockups should not drift into these anti-patterns:

- raw filesystem browser as the main authoring model
- raw Three.js scene graph as the main navigation model
- giant text-heavy builder panels
- separate file editor detached from project context
- old capability rail recreated with different styling
- prompt-first UI with tree and preview reduced to secondary status panels

## Legacy Builder Patterns To Retire

Do not carry these patterns forward as primary UI ideas:

- flat capability icon rail as the main authoring model
- controls/code split as the main central panel abstraction
- hidden workflow state that only appears in logs
- auto-open first experience behavior
- separate settings and file-editing worlds that fragment context
