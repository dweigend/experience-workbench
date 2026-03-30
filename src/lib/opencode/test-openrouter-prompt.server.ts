import { syncOpencodeRuntimeSettings } from "./opencode-runtime-settings.server";
import { readOpencodeSettings } from "./opencode-settings-store.server";
import { ensureOpenRouterAccess } from "./openrouter-auth.server";
import { OPENROUTER_PROVIDER_ID } from "./openrouter-config.server";
import { getLocalOpencodeClient } from "./local-instance.server";
import { runOpencodePrompt } from "./run-opencode-prompt.server";

export interface OpenRouterTestResult {
  answer: string;
  cost: number;
  modelID: string;
  providerID: string;
  tokens: {
    cacheRead: number;
    cacheWrite: number;
    input: number;
    output: number;
    reasoning: number;
    total: number;
  };
}

async function resolveOpenRouterModel() {
  const client = await getLocalOpencodeClient();
  const providers = await client.provider.list();
  const openrouterProvider = providers.data?.all.find(
    (provider) => provider.id === OPENROUTER_PROVIDER_ID,
  );

  return {
    models: openrouterProvider ? Object.keys(openrouterProvider.models) : [],
  };
}

async function resolveOpenRouterModelSelection(requestedModelId?: string) {
  const { models } = await resolveOpenRouterModel();
  const modelID = requestedModelId?.trim() || models[0];

  if (!modelID) {
    throw new Error(
      "OpenRouter models are unavailable in the local OpenCode instance.",
    );
  }

  if (!models.includes(modelID)) {
    throw new Error(
      `Model "${modelID}" is unavailable in the local OpenCode instance.`,
    );
  }

  return {
    model: {
      modelID,
      providerID: OPENROUTER_PROVIDER_ID,
    },
  };
}

export async function runOpenRouterTestPrompt(
  prompt: string,
  requestedModelId?: string,
): Promise<OpenRouterTestResult> {
  const settings = await readOpencodeSettings();
  await syncOpencodeRuntimeSettings(settings);
  await ensureOpenRouterAccess();

  const trimmedPrompt = prompt.trim();

  if (!trimmedPrompt) {
    throw new Error("Please enter a short OpenRouter test prompt.");
  }

  const { model } = await resolveOpenRouterModelSelection(requestedModelId);
  const result = await runOpencodePrompt("OpenRouter test", trimmedPrompt, {
    modelID: model.modelID,
    source: "smoke-test",
    system: "Reply with a concise plain-text answer.",
  });

  return {
    answer: result.answer,
    cost: result.cost,
    modelID: model.modelID,
    providerID: result.providerID,
    tokens: result.tokens,
  };
}
