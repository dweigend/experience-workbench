import type { McpStatus } from "$lib/opencode/index.server";
import { getOpencodeMcpStatus } from "./opencode-runtime-settings.server";
import type { OpencodeMcpSettings, OpencodeSettings } from "./opencode-settings-store.server";
import {
	getOpencodeUsageSummary,
	type OpencodeUsageSummary,
} from "./opencode-usage-history.server";
import {
	type CuratedOpenRouterModel,
	getCuratedOpenRouterModels,
	isCuratedOpenRouterModelId,
} from "./openrouter-models.server";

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

export interface OpencodeSettingsDashboardData {
	integrations: DashboardIntegration[];
	modelCostBreakdown: DashboardModelCost[];
	models: CuratedOpenRouterModel[];
	plugins: DashboardPlugin[];
	settings: OpencodeSettings;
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

function formatCurrency(value: number): string {
	return new Intl.NumberFormat("en-US", {
		currency: "USD",
		maximumFractionDigits: value >= 10 ? 2 : 4,
		style: "currency",
	}).format(value);
}

function describeMcpStatus(status: McpStatus): DashboardIntegration["status"] {
	return status.status;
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
	settings: OpencodeSettings;
}): Promise<OpencodeSettingsDashboardData> {
	const [models, usageSummary, mcpStatus] = await Promise.all([
		getCuratedOpenRouterModels(),
		getOpencodeUsageSummary(),
		getOpencodeMcpStatus(),
	]);

	return {
		integrations: buildIntegrations(input.settings.mcp, mcpStatus),
		modelCostBreakdown: buildModelCostBreakdown(usageSummary),
		models,
		plugins: [...PLUGIN_CATALOG],
		settings: input.settings,
		usageSummary,
	};
}

export { isCuratedOpenRouterModelId };
