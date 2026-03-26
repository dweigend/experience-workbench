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

export async function runOpencodePrompt(
	title: string,
	prompt: string,
): Promise<OpencodePromptResult> {
	await ensureOpenRouterAccess();
	const settings = await readOpencodeSettings();
	await syncOpencodeRuntimeSettings(settings);
	const client = await getLocalOpencodeClient();

	const session = await client.session.create({
		body: { title },
	});

	if (!session.data) {
		throw new Error("OpenCode session could not be created.");
	}

	const result = await client.session.prompt({
		path: { id: session.data.id },
		body: {
			model: {
				modelID: settings.model.modelId,
				providerID: OPENROUTER_PROVIDER_ID,
			},
			parts: [{ type: "text", text: prompt }],
		},
	});

	if (!result.data) {
		throw new Error("OpenCode returned no response.");
	}

	const message = result.data.info;

	const diff = await client.session.diff({
		path: { id: session.data.id },
	});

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
		source: "experience-edit",
		title,
		tokens,
	}).catch(() => undefined);

	return {
		answer: getText(result.data.parts),
		changedFiles: (diff.data ?? []).map((entry) => entry.file),
		cost: message.cost,
		modelID: message.modelID,
		providerID: message.providerID,
		tokens,
	};
}
