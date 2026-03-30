# OpenCode Architecture

This folder owns the local OpenCode integration for the app: runtime startup,
runtime configuration, settings persistence, provider auth, prompt execution,
usage tracking, and the builder edit workflow.

## Responsibilities

- `local-instance.server.ts`
  Starts or reconnects to the per-process local OpenCode runtime
- `opencode-runtime-config.server.ts`
  Builds runtime config from committed defaults plus stored settings
- `opencode-settings-store.server.ts`
  Persists local settings under `.local/opencode/`
- `opencode-runtime-settings.server.ts`
  Pushes persisted settings into the running runtime
- `openrouter-auth.server.ts`
  Validates, stores, and reapplies the OpenRouter credential
- `run-opencode-prompt.server.ts`
  Creates prompt sessions, collects diffs, and records usage
- `builder-v1-*.server.ts`
  Builder prompt generation, validation, checkpoints, run history, and edits

## Design Rules

- Keep the runtime singleton local to the app process.
- Keep provider validation, secret storage, settings storage, and prompt
  execution in separate modules.
- Reuse fresh sessions per request unless a workflow explicitly needs to keep
  one.
- Keep builder editing narrow: one selected file, one prompt, then validation.
- Prefer the official SDK surface over custom wrappers unless the app needs a
  clear boundary.

## Local Data

The OpenCode workspace stores local-only data in `.local/opencode/`.

This includes:

- stored OpenRouter credentials
- persisted runtime settings
- usage history and builder run artifacts where applicable

Do not commit `.local/` contents.

## Main Flows

### Save provider access

1. Validate the OpenRouter API key.
2. Store it in the local secret file.
3. Push it into the active local OpenCode runtime.

### Run a generic prompt

1. Ensure local settings are loaded and synced.
2. Ensure OpenRouter access is valid.
3. Create a fresh OpenCode session.
4. Submit the prompt.
5. Record changed files, token usage, and cost.
6. Delete the session unless the caller asked to keep it.

### Run a builder edit

1. Read exactly one selected experience file.
2. Build a strict single-file prompt.
3. Run the prompt through the local runtime.
4. Validate the result.
5. Roll back on failure before persisting the run record.
