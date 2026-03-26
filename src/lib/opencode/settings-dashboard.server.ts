import type { McpStatus } from "$lib/opencode/index.server";
import { getOpencodeMcpStatus } from "./opencode-runtime-settings.server";
import type {
	OpencodeMcpSettings,
	OpencodeModelSettings,
	OpencodePluginSettings,
	OpencodeSettings,
} from "./opencode-settings-store.server";
import {
	getOpencodeUsageSummary,
	type OpencodeUsageSummary,
} from "./opencode-usage-history.server";
import type { OpenRouterStatus } from "./openrouter-auth.server";
import {
	type CuratedOpenRouterModel,
	getCuratedOpenRouterModels,
	isCuratedOpenRouterModelId,
} from "./openrouter-models.server";

export interface DashboardHighlight {
	context: string;
	label: string;
	value: string;
}

export interface DashboardIntegration {
	description: string;
	id: string;
	status:
		| "connected"
		| "disabled"
		| "embedded"
		| "failed"
		| "needs_auth"
		| "needs_client_registration"
		| "planned"
		| "ready";
	title: string;
}

export interface DashboardPlugin {
	defaultEnabled: boolean;
	description: string;
	id: "costGuards" | "reasoning" | "structuredOutput" | "toolCalls";
	title: string;
}

export interface DashboardModelCost {
	modelId: string;
	requestCount: number;
	share: string;
	spend: string;
}

export interface SupportedParameterSummary {
	defaultValue: string;
	id: string;
	isConfigured: boolean;
	isSupported: boolean;
}

export interface OpencodeSettingsDashboardData {
	accountUsage: {
		limitRemaining?: number | null;
		usage?: number;
	};
	highlights: DashboardHighlight[];
	integrations: DashboardIntegration[];
	mcpStatus: Record<string, McpStatus>;
	modelCostBreakdown: DashboardModelCost[];
	models: CuratedOpenRouterModel[];
	plugins: DashboardPlugin[];
	settings: OpencodeSettings;
	supportedParameters: SupportedParameterSummary[];
	usageSummary: OpencodeUsageSummary;
}

const PLUGIN_CATALOG: DashboardPlugin[] = [
	{
		defaultEnabled: true,
		description: "Expose tool-related request fields and MCP affordances in the dashboard.",
		id: "toolCalls",
		title: "Tool Calls",
	},
	{
		defaultEnabled: true,
		description: "Keep response-format and schema-related settings visible in one place.",
		id: "structuredOutput",
		title: "Structured Output",
	},
	{
		defaultEnabled: false,
		description: "Track reasoning-related controls for models that support them.",
		id: "reasoning",
		title: "Reasoning Controls",
	},
	{
		defaultEnabled: false,
		description: "Reserve room for app-level budgets and warnings.",
		id: "costGuards",
		title: "Cost Guards",
	},
] as const;

const PARAMETER_LABELS: Record<string, string> = {
	frequency_penalty: "Frequency penalty",
	max_tokens: "Max tokens",
	presence_penalty: "Presence penalty",
	reasoning: "Reasoning",
	repetition_penalty: "Repetition penalty",
	response_format: "Response format",
	seed: "Seed",
	structured_outputs: "Structured outputs",
	temperature: "Temperature",
	tools: "Tools",
	top_k: "Top K",
	top_p: "Top P",
};

function formatCurrency(value: number): string {
	return new Intl.NumberFormat("en-US", {
		currency: "USD",
		maximumFractionDigits: value >= 10 ? 2 : 4,
		style: "currency",
	}).format(value);
}

function formatCompactNumber(value: number): string {
	return new Intl.NumberFormat("en-US", {
		maximumFractionDigits: 1,
		notation: "compact",
	}).format(value);
}

function describeMcpStatus(status: McpStatus): DashboardIntegration["status"] {
	return status.status;
}

function getSelectedModel(
	models: CuratedOpenRouterModel[],
	modelId: string,
): CuratedOpenRouterModel {
	return models.find((model) => model.id === modelId) ?? models[0];
}

function toDefaultValue(value: number | null | undefined): string {
	return value == null ? "n/a" : `${value}`;
}

function buildSupportedParameters(
	model: CuratedOpenRouterModel,
	settings: OpencodeModelSettings,
): SupportedParameterSummary[] {
	const configuredParameters = new Set<string>();

	if (settings.temperature != null) configuredParameters.add("temperature");
	if (settings.topP != null) configuredParameters.add("top_p");
	if (settings.topK != null) configuredParameters.add("top_k");
	if (settings.maxTokens != null) configuredParameters.add("max_tokens");
	if (settings.frequencyPenalty != null) configuredParameters.add("frequency_penalty");
	if (settings.presencePenalty != null) configuredParameters.add("presence_penalty");
	if (settings.repetitionPenalty != null) configuredParameters.add("repetition_penalty");
	if (settings.seed != null) configuredParameters.add("seed");
	if (settings.toolsEnabled) configuredParameters.add("tools");
	if (settings.reasoningEnabled) configuredParameters.add("reasoning");
	if (settings.responseFormat === "json_object") configuredParameters.add("response_format");
	if (settings.responseFormat === "json_schema") {
		configuredParameters.add("response_format");
		configuredParameters.add("structured_outputs");
	}

	const keys = new Set([
		...Object.keys(PARAMETER_LABELS),
		...model.supportedParameters,
		...configuredParameters,
	]);

	return [...keys]
		.sort((left, right) => left.localeCompare(right))
		.map((key) => ({
			defaultValue: toDefaultValue(model.defaultParameters[key]),
			id: PARAMETER_LABELS[key] ?? key,
			isConfigured: configuredParameters.has(key),
			isSupported: model.supportedParameters.includes(key),
		}));
}

function buildHighlights(input: {
	mcpStatus: Record<string, McpStatus>;
	openrouterStatus: OpenRouterStatus;
	settings: OpencodeSettings;
	usageSummary: OpencodeUsageSummary;
}) {
	const connectedMcpCount = Object.values(input.mcpStatus).filter(
		(status) => status.status === "connected",
	).length;

	return [
		{
			context: "Current default model persisted under the local OpenCode settings file.",
			label: "Default Model",
			value: input.settings.model.modelId,
		},
		{
			context: "Seven-day tracked spend from local OpenCode prompt history.",
			label: "Tracked Spend",
			value: formatCurrency(input.usageSummary.totalSpend),
		},
		{
			context: "Requests recorded by the local OpenCode prompt flows.",
			label: "Tracked Requests",
			value: `${input.usageSummary.totalRequests}`,
		},
		{
			context: "Connected MCP servers in the current OpenCode runtime.",
			label: "Connected MCPs",
			value: `${connectedMcpCount}`,
		},
		{
			context: "Remaining OpenRouter account credits from the key validation endpoint.",
			label: "Credits Remaining",
			value:
				input.openrouterStatus.limitRemaining != null
					? `${formatCompactNumber(input.openrouterStatus.limitRemaining)}`
					: "n/a",
		},
	];
}

function buildIntegrations(
	mcpSettings: OpencodeMcpSettings,
	mcpStatus: Record<string, McpStatus>,
): DashboardIntegration[] {
	const localStatus = mcpSettings.serverName ? mcpStatus[mcpSettings.serverName] : undefined;

	return [
		{
			description: "Already available through the local OpenCode runtime and edit permissions.",
			id: "filesystem",
			status: "embedded",
			title: "Workspace Filesystem",
		},
		{
			description: mcpSettings.command
				? `Local MCP command: ${mcpSettings.command}`
				: "Configure a local MCP command and optionally auto-connect it.",
			id: "custom",
			status: localStatus ? describeMcpStatus(localStatus) : "ready",
			title: mcpSettings.serverName || "Custom Local MCP",
		},
		{
			description:
				"Reserved for browser automation MCP wiring once a concrete server is configured.",
			id: "browser",
			status: "planned",
			title: "Browser / Devtools MCP",
		},
		{
			description: "Reserved for repository automation and review workflows.",
			id: "github",
			status: "planned",
			title: "GitHub MCP",
		},
	];
}

function buildModelCostBreakdown(usageSummary: OpencodeUsageSummary): DashboardModelCost[] {
	return usageSummary.modelBreakdown.slice(0, 6).map((entry) => ({
		modelId: entry.modelId,
		requestCount: entry.requestCount,
		share: `${Math.round(entry.share * 100)}%`,
		spend: formatCurrency(entry.spend),
	}));
}

export async function getOpencodeSettingsDashboardData(input: {
	openrouterStatus: OpenRouterStatus;
	settings: OpencodeSettings;
}): Promise<OpencodeSettingsDashboardData> {
	const [models, usageSummary, mcpStatus] = await Promise.all([
		getCuratedOpenRouterModels(),
		getOpencodeUsageSummary(),
		getOpencodeMcpStatus(),
	]);

	const selectedModel = getSelectedModel(models, input.settings.model.modelId);

	return {
		accountUsage: {
			limitRemaining: input.openrouterStatus.limitRemaining,
			usage: input.openrouterStatus.usage,
		},
		highlights: buildHighlights({
			mcpStatus,
			openrouterStatus: input.openrouterStatus,
			settings: input.settings,
			usageSummary,
		}),
		integrations: buildIntegrations(input.settings.mcp, mcpStatus),
		mcpStatus,
		modelCostBreakdown: buildModelCostBreakdown(usageSummary),
		models,
		plugins: [...PLUGIN_CATALOG],
		settings: input.settings,
		supportedParameters: buildSupportedParameters(selectedModel, input.settings.model),
		usageSummary,
	};
}

export { isCuratedOpenRouterModelId };
