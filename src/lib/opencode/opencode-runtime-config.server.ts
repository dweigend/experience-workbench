import type { Config } from "$lib/opencode/index.server";

import { OPENROUTER_PROVIDER_ID } from "./openrouter-config.server";
import { getCuratedOpenRouterModels } from "./openrouter-models.server";
import type { OpencodeSettings } from "./opencode-settings-store.server";

const BASE_RUNTIME_CONFIG = {
	autoupdate: false,
	enabled_providers: [OPENROUTER_PROVIDER_ID],
	permission: {
		bash: "allow",
		edit: "allow",
		external_directory: "deny",
		webfetch: "deny",
	},
	share: "manual",
} as const satisfies Config;

function parseCommandLine(command: string): string[] {
	const args: string[] = [];
	let current = "";
	let quote: '"' | "'" | null = null;
	let escaped = false;

	for (const char of command.trim()) {
		if (escaped) {
			current += char;
			escaped = false;
			continue;
		}

		if (char === "\\") {
			escaped = true;
			continue;
		}

		if (quote) {
			if (char === quote) {
				quote = null;
			} else {
				current += char;
			}
			continue;
		}

		if (char === '"' || char === "'") {
			quote = char;
			continue;
		}

		if (/\s/.test(char)) {
			if (current) {
				args.push(current);
				current = "";
			}
			continue;
		}

		current += char;
	}

	if (current) {
		args.push(current);
	}

	return args;
}

function parseEnvironmentJson(environmentJson: string): Record<string, string> {
	if (!environmentJson.trim()) {
		return {};
	}

	const parsed = JSON.parse(environmentJson) as unknown;

	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
		throw new Error("MCP environment must be a JSON object.");
	}

	return Object.fromEntries(
		Object.entries(parsed as Record<string, unknown>)
			.filter(([, value]) => typeof value === "string")
			.map(([key, value]) => [key, value as string]),
	);
}

function toProviderModelId(modelId: string) {
	return `${OPENROUTER_PROVIDER_ID}/${modelId}`;
}

function buildAgentConfig(
	settings: OpencodeSettings,
	input: {
		description?: string;
		maxSteps?: number;
		mode?: "all" | "primary" | "subagent";
		prompt?: string;
	},
) {
	return {
		description: input.description,
		maxSteps: input.maxSteps,
		mode: input.mode,
		model: toProviderModelId(settings.model.modelId),
		prompt: input.prompt,
		temperature: settings.model.temperature ?? undefined,
		top_p: settings.model.topP ?? undefined,
	};
}

export async function buildRuntimeConfig(settings: OpencodeSettings): Promise<Config> {
	const curatedModels = await getCuratedOpenRouterModels();

	const config: Config = {
		...BASE_RUNTIME_CONFIG,
		agent: {
			build: buildAgentConfig(settings, {}),
			general: buildAgentConfig(settings, {
				description:
					"General-purpose agent for researching complex questions and executing multi-step tasks.",
				mode: "subagent",
			}),
		},
		model: toProviderModelId(settings.model.modelId),
		provider: {
			[OPENROUTER_PROVIDER_ID]: {
				name: "OpenRouter",
				npm: "@ai-sdk/openai-compatible",
				options: {
					baseURL: "https://openrouter.ai/api/v1",
				},
				models: Object.fromEntries(
					curatedModels.map((model) => [
						model.id,
						{
							name: model.label,
						},
					]),
				),
			},
		},
	};

	if (settings.mcp.serverName && settings.mcp.command.trim()) {
		config.mcp = {
			[settings.mcp.serverName]: {
				command: parseCommandLine(settings.mcp.command),
				enabled: settings.mcp.enabled,
				environment: parseEnvironmentJson(settings.mcp.environmentJson),
				timeout: settings.mcp.timeoutMs,
				type: "local",
			},
		};
	}

	return config;
}
