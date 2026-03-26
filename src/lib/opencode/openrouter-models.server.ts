import { OPENROUTER_MODELS_TTL_MS, OPENROUTER_MODELS_URL } from "./openrouter-config.server";

export interface CuratedOpenRouterModel {
	contextLength: number | null;
	defaultParameters: Record<string, number | null>;
	description: string;
	id: string;
	label: string;
	promptCostPerMillion: number | null;
	completionCostPerMillion: number | null;
	supportedParameters: string[];
	vendor: string;
}

interface OpenRouterModelApiRecord {
	id?: string;
	name?: string;
	description?: string;
	context_length?: number;
	supported_parameters?: unknown;
	default_parameters?: unknown;
	pricing?: {
		prompt?: string;
		completion?: string;
	};
}

interface OpenRouterModelsCache {
	models: CuratedOpenRouterModel[];
	storedAt: number;
}

const CURATED_MODEL_IDS = [
	"minimax/minimax-m2.7",
	"z-ai/glm-5",
	"google/gemini-3-flash-preview",
	"moonshotai/kimi-k2.5",
	"openai/gpt-5.4-mini",
	"deepseek/deepseek-v3.2",
	"qwen/qwen3-coder-next",
	"mistralai/devstral-2512",
] as const;

const FALLBACK_LABELS: Record<string, { label: string; vendor: string }> = {
	"deepseek/deepseek-v3.2": { label: "DeepSeek V3.2", vendor: "DeepSeek" },
	"google/gemini-3-flash-preview": {
		label: "Gemini 3 Flash Preview",
		vendor: "Google",
	},
	"minimax/minimax-m2.7": { label: "MiniMax M2.7", vendor: "MiniMax" },
	"mistralai/devstral-2512": { label: "Devstral 2512", vendor: "Mistral AI" },
	"moonshotai/kimi-k2.5": { label: "Kimi K2.5", vendor: "Moonshot AI" },
	"openai/gpt-5.4-mini": { label: "GPT-5.4 Mini", vendor: "OpenAI" },
	"qwen/qwen3-coder-next": { label: "Qwen3 Coder Next", vendor: "Qwen" },
	"z-ai/glm-5": { label: "GLM-5", vendor: "Z.AI" },
};

declare global {
	var __experienceBenchOpenRouterModels: OpenRouterModelsCache | undefined;
}

function normalizeSupportedParameters(value: unknown): string[] {
	return Array.isArray(value)
		? value.filter((item): item is string => typeof item === "string").sort()
		: [];
}

function normalizeDefaultParameters(value: unknown): Record<string, number | null> {
	if (!value || typeof value !== "object") {
		return {};
	}

	return Object.fromEntries(
		Object.entries(value as Record<string, unknown>).map(([key, item]) => [
			key,
			typeof item === "number" && Number.isFinite(item) ? item : null,
		]),
	);
}

function toCostPerMillion(value: string | undefined): number | null {
	if (!value) {
		return null;
	}

	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed * 1_000_000 : null;
}

function deriveLabel(modelId: string, rawName?: string) {
	const fallback = FALLBACK_LABELS[modelId];

	if (!rawName) {
		return (
			fallback ?? {
				label: modelId,
				vendor: modelId.split("/")[0] ?? "Unknown",
			}
		);
	}

	const [vendor, label] = rawName.split(":");

	return {
		label: label?.trim() || fallback?.label || rawName.trim(),
		vendor: vendor?.trim() || fallback?.vendor || modelId.split("/")[0] || "Unknown",
	};
}

function mapModel(record: OpenRouterModelApiRecord): CuratedOpenRouterModel | null {
	if (!record.id || !CURATED_MODEL_IDS.includes(record.id as (typeof CURATED_MODEL_IDS)[number])) {
		return null;
	}

	const { label, vendor } = deriveLabel(record.id, record.name);

	return {
		completionCostPerMillion: toCostPerMillion(record.pricing?.completion),
		contextLength: typeof record.context_length === "number" ? record.context_length : null,
		defaultParameters: normalizeDefaultParameters(record.default_parameters),
		description: typeof record.description === "string" ? record.description : "",
		id: record.id,
		label,
		promptCostPerMillion: toCostPerMillion(record.pricing?.prompt),
		supportedParameters: normalizeSupportedParameters(record.supported_parameters),
		vendor,
	};
}

async function fetchCuratedModels(): Promise<CuratedOpenRouterModel[]> {
	const response = await fetch(OPENROUTER_MODELS_URL, {
		headers: {
			Accept: "application/json",
		},
	});

	if (!response.ok) {
		throw new Error(`OpenRouter models request failed with status ${response.status}.`);
	}

	const payload = (await response.json()) as { data?: OpenRouterModelApiRecord[] };
	const mapped = (payload.data ?? [])
		.map(mapModel)
		.filter((model): model is CuratedOpenRouterModel => Boolean(model));

	return CURATED_MODEL_IDS.map((modelId) => {
		return (
			mapped.find((item) => item.id === modelId) ?? {
				completionCostPerMillion: null,
				contextLength: null,
				defaultParameters: {},
				description: "",
				id: modelId,
				label: FALLBACK_LABELS[modelId].label,
				promptCostPerMillion: null,
				supportedParameters: [],
				vendor: FALLBACK_LABELS[modelId].vendor,
			}
		);
	});
}

export function isCuratedOpenRouterModelId(modelId: string): boolean {
	return CURATED_MODEL_IDS.includes(modelId as (typeof CURATED_MODEL_IDS)[number]);
}

export async function getCuratedOpenRouterModels(): Promise<CuratedOpenRouterModel[]> {
	const cached = globalThis.__experienceBenchOpenRouterModels;

	if (cached && Date.now() - cached.storedAt < OPENROUTER_MODELS_TTL_MS) {
		return cached.models;
	}

	try {
		const models = await fetchCuratedModels();
		globalThis.__experienceBenchOpenRouterModels = {
			models,
			storedAt: Date.now(),
		};
		return models;
	} catch {
		if (cached) {
			return cached.models;
		}

		return CURATED_MODEL_IDS.map((id) => ({
			completionCostPerMillion: null,
			contextLength: null,
			defaultParameters: {},
			description: "",
			id,
			label: FALLBACK_LABELS[id].label,
			promptCostPerMillion: null,
			supportedParameters: [],
			vendor: FALLBACK_LABELS[id].vendor,
		}));
	}
}
