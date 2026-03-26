import { randomUUID } from "node:crypto";

import { getLocalOpencodeClient } from "./local-instance.server";
import { syncOpencodeRuntimeSettings } from "./opencode-runtime-settings.server";
import { readOpencodeSettings } from "./opencode-settings-store.server";
import { recordOpencodeUsage } from "./opencode-usage-history.server";
import { ensureOpenRouterAccess } from "./openrouter-auth.server";
import { OPENROUTER_PROVIDER_ID } from "./openrouter-config.server";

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

	return {
		client,
		models: openrouterProvider ? Object.keys(openrouterProvider.models) : [],
	};
}

async function resolveOpenRouterModelSelection(requestedModelId?: string) {
	const { client, models } = await resolveOpenRouterModel();
	const modelID = requestedModelId?.trim() || models[0];

	if (!modelID) {
		throw new Error("OpenRouter models are unavailable in the local OpenCode instance.");
	}

	if (!models.includes(modelID)) {
		throw new Error(`Model "${modelID}" is unavailable in the local OpenCode instance.`);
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
	requestedModelId?: string,
): Promise<OpenRouterTestResult> {
	await ensureOpenRouterAccess();
	const settings = await readOpencodeSettings();
	await syncOpencodeRuntimeSettings(settings);

	const trimmedPrompt = prompt.trim();

	if (!trimmedPrompt) {
		throw new Error("Please enter a short OpenRouter test prompt.");
	}

	const { client, model } = await resolveOpenRouterModelSelection(requestedModelId);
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

	const message = result.data.info;

	const tokens = {
		cacheRead: message.tokens.cache.read,
		cacheWrite: message.tokens.cache.write,
		input: message.tokens.input,
		output: message.tokens.output,
		reasoning: message.tokens.reasoning,
		total: message.tokens.input + message.tokens.output + message.tokens.reasoning,
	};

	await recordOpencodeUsage({
		completedAt: new Date(message.time.completed ?? Date.now()).toISOString(),
		cost: message.cost,
		id: message.id || randomUUID(),
		modelId: message.modelID,
		providerId: message.providerID,
		requests: 1,
		source: "smoke-test",
		title: "OpenRouter test",
		tokens,
	}).catch(() => undefined);

	return {
		answer: getText(result.data.parts),
		cost: message.cost,
		modelID: model.modelID,
		providerID: message.providerID,
		tokens,
	};
}
