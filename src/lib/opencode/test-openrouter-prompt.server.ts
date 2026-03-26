import { getLocalOpencodeClient } from "./local-instance.server";
import { ensureOpenRouterAccess } from "./openrouter-auth.server";
import { OPENROUTER_PROVIDER_ID } from "./openrouter-config.server";

export interface OpenRouterTestResult {
  answer: string;
  modelID: string;
}

function getText(parts: Array<{ type: string; text?: string }>) {
  return parts
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

async function resolveOpenRouterModel() {
  const client = await getLocalOpencodeClient();
  const providers = await client.provider.list();
  const openrouterProvider = providers.data?.all.find(
    (provider) => provider.id === OPENROUTER_PROVIDER_ID,
  );

  // For the smoke test we intentionally pick the first model exposed by the
  // provider, because the goal is connectivity verification rather than model selection.
  const modelID = openrouterProvider
    ? Object.keys(openrouterProvider.models)[0]
    : undefined;

  if (!modelID) {
    throw new Error(
      "OpenRouter models are unavailable in the local OpenCode instance.",
    );
  }

  return {
    client,
    model: {
      modelID,
      providerID: OPENROUTER_PROVIDER_ID,
    },
  };
}

export async function runOpenRouterTestPrompt(
  prompt: string,
): Promise<OpenRouterTestResult> {
  await ensureOpenRouterAccess();

  const trimmedPrompt = prompt.trim();

  if (!trimmedPrompt) {
    throw new Error("Please enter a short OpenRouter test prompt.");
  }

  const { client, model } = await resolveOpenRouterModel();
  const session = await client.session.create({
    body: { title: "OpenRouter test" },
  });

  if (!session.data) {
    throw new Error("The OpenRouter test session could not be created.");
  }

  const result = await client.session.prompt({
    body: {
      model,
      parts: [{ type: "text", text: trimmedPrompt }],
      system: "Reply with a concise plain-text answer.",
    },
    path: { id: session.data.id },
  });

  if (!result.data) {
    throw new Error("The OpenRouter test returned no response.");
  }

  return {
    answer: getText(result.data.parts),
    modelID: model.modelID,
  };
}
