import type { Config, McpStatus } from "$lib/opencode/index.server";

import { getLocalOpencodeClient } from "./local-instance.server";
import type { OpencodeSettings } from "./opencode-settings-store.server";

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

function mergeAgentConfig(
	config: Config | undefined,
	settings: OpencodeSettings,
	agentName: string,
) {
	const existingAgent =
		config?.agent && typeof config.agent === "object" ? config.agent[agentName] : undefined;

	return {
		...(existingAgent ?? {}),
		model: settings.model.modelId,
		temperature: settings.model.temperature ?? undefined,
		top_p: settings.model.topP ?? undefined,
	};
}

function buildRuntimeConfig(config: Config | undefined, settings: OpencodeSettings): Config {
	const nextConfig: Config = {
		...(config ?? {}),
		agent: {
			...(config?.agent ?? {}),
			build: mergeAgentConfig(config, settings, "build"),
			general: mergeAgentConfig(config, settings, "general"),
		},
		model: settings.model.modelId,
	};

	if (settings.mcp.serverName && settings.mcp.command.trim()) {
		nextConfig.mcp = {
			...(config?.mcp ?? {}),
			[settings.mcp.serverName]: {
				command: parseCommandLine(settings.mcp.command),
				enabled: settings.mcp.enabled,
				environment: parseEnvironmentJson(settings.mcp.environmentJson),
				timeout: settings.mcp.timeoutMs,
				type: "local",
			},
		};
	}

	return nextConfig;
}

export async function syncOpencodeRuntimeSettings(settings: OpencodeSettings) {
	const client = await getLocalOpencodeClient();
	const currentConfigResponse = await client.config.get();
	const currentConfig = currentConfigResponse.data;
	const nextConfig = buildRuntimeConfig(currentConfig, settings);

	await client.config.update({
		body: nextConfig,
	});

	if (settings.mcp.serverName) {
		if (settings.mcp.enabled && settings.mcp.autoConnect) {
			await client.mcp.connect({
				path: {
					name: settings.mcp.serverName,
				},
			});
		}

		if (!settings.mcp.enabled) {
			await client.mcp
				.disconnect({
					path: {
						name: settings.mcp.serverName,
					},
				})
				.catch(() => undefined);
		}
	}
}

export async function getOpencodeMcpStatus(): Promise<Record<string, McpStatus>> {
	try {
		const client = await getLocalOpencodeClient();
		const result = await client.mcp.status();
		return result.data ?? {};
	} catch {
		return {};
	}
}
