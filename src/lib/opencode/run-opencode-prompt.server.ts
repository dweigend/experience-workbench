// Runs prompt sessions against the local OpenCode runtime and translates the
// SDK response into the app's smaller prompt result shape. Keep session setup,
// cleanup, diff collection, and usage tracking together here.

import { randomUUID } from "node:crypto";

import { getLocalOpencodeClient } from "./local-instance.server";
import { syncOpencodeRuntimeSettings } from "./opencode-runtime-settings.server";
import { readOpencodeSettings } from "./opencode-settings-store.server";
import { recordOpencodeUsage } from "./opencode-usage-history.server";
import { ensureOpenRouterAccess } from "./openrouter-auth.server";
import { OPENROUTER_PROVIDER_ID } from "./openrouter-config.server";

export interface OpencodePromptResult {
  answer: string;
  changedFiles: string[];
  cost: number;
  messageId: string | null;
  modelID: string;
  providerID: string;
  sessionId: string;
  tokens: {
    cacheRead: number;
    cacheWrite: number;
    input: number;
    output: number;
    reasoning: number;
    total: number;
  };
}

interface RunOpencodePromptOptions {
  keepSession?: boolean;
  modelID?: string;
  source?: "experience-edit" | "smoke-test";
  system?: string;
}

/** Extracts the final plain-text answer from OpenCode message parts. */
function getText(parts: Array<{ type: string; text?: string }>) {
  return parts
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

async function deleteSession(
  sessionId: string,
  client?: Awaited<ReturnType<typeof getLocalOpencodeClient>>,
) {
  const resolvedClient = client ?? (await getLocalOpencodeClient());
  await resolvedClient.session.delete({
    path: { id: sessionId },
  });
}

function resolveModelID(
  settings: Awaited<ReturnType<typeof readOpencodeSettings>>,
  requestedModelID?: string,
) {
  return requestedModelID?.trim() || settings.model.modelId;
}

export async function runOpencodePrompt(
  title: string,
  prompt: string,
  options: RunOpencodePromptOptions = {},
): Promise<OpencodePromptResult> {
  const settings = await readOpencodeSettings();
  await syncOpencodeRuntimeSettings(settings);
  await ensureOpenRouterAccess();
  const client = await getLocalOpencodeClient();
  const keepSession = options.keepSession ?? false;
  let shouldDeleteSession = !keepSession;

  const session = await client.session.create({
    body: { title },
  });

  if (!session.data) {
    throw new Error("OpenCode session could not be created.");
  }

  try {
    const result = await client.session.prompt({
      path: { id: session.data.id },
      body: {
        model: {
          modelID: resolveModelID(settings, options.modelID),
          providerID: OPENROUTER_PROVIDER_ID,
        },
        parts: [{ type: "text", text: prompt }],
        system: options.system,
      },
    });

    if (!result.data) {
      throw new Error("OpenCode returned no response.");
    }

    const message = result.data.info;

    // Read the session diff after the prompt so callers can decide whether to
    // persist, validate, or roll back changes at a higher workflow layer.
    const diff = await client.session.diff({
      path: { id: session.data.id },
    });

    const tokens = {
      cacheRead: message.tokens.cache.read,
      cacheWrite: message.tokens.cache.write,
      input: message.tokens.input,
      output: message.tokens.output,
      reasoning: message.tokens.reasoning,
      total:
        message.tokens.input + message.tokens.output + message.tokens.reasoning,
    };

    await recordOpencodeUsage({
      completedAt: new Date(message.time.completed ?? Date.now()).toISOString(),
      cost: message.cost,
      id: message.id || randomUUID(),
      modelId: message.modelID,
      providerId: message.providerID,
      requests: 1,
      source: options.source ?? "experience-edit",
      title,
      tokens,
    }).catch(() => undefined);

    return {
      answer: getText(result.data.parts),
      changedFiles: (diff.data ?? []).map((entry) => entry.file),
      cost: message.cost,
      messageId: message.id || null,
      modelID: message.modelID,
      providerID: message.providerID,
      sessionId: session.data.id,
      tokens,
    };
  } catch (error) {
    shouldDeleteSession = true;
    throw error;
  } finally {
    if (shouldDeleteSession) {
      await deleteSession(session.data.id, client).catch(() => undefined);
    }
  }
}

/** Reverts a kept session to the specified message boundary. */
export async function revertOpencodePromptResult(input: {
  messageId: string;
  sessionId: string;
}) {
  const client = await getLocalOpencodeClient();
  await client.session.revert({
    body: {
      messageID: input.messageId,
    },
    path: {
      id: input.sessionId,
    },
  });
}

/** Best-effort cleanup for callers that deliberately kept a session open. */
export async function deleteOpencodeSession(sessionId: string) {
  await deleteSession(sessionId).catch(() => undefined);
}
