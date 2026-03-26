import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";

import { OPENCODE_LOCAL_DATA_DIR, OPENCODE_USAGE_HISTORY_PATH } from "./openrouter-config.server";

export interface OpencodeUsageEntry {
	completedAt: string;
	cost: number;
	id: string;
	modelId: string;
	providerId: string;
	requests: number;
	source: "experience-edit" | "smoke-test";
	title: string;
	tokens: {
		cacheRead: number;
		cacheWrite: number;
		input: number;
		output: number;
		reasoning: number;
		total: number;
	};
}

export interface UsageChartPoint {
	label: string;
	requests: number;
	spend: number;
}

export interface UsageModelSpend {
	modelId: string;
	requestCount: number;
	share: number;
	spend: number;
}

export interface OpencodeUsageSummary {
	lastUpdatedAt?: string;
	modelBreakdown: UsageModelSpend[];
	points: UsageChartPoint[];
	totalRequests: number;
	totalSpend: number;
}

const MAX_USAGE_ENTRIES = 500;

function normalizeUsageEntry(value: unknown): OpencodeUsageEntry | null {
	if (!value || typeof value !== "object") {
		return null;
	}

	const candidate = value as Record<string, unknown>;

	if (
		typeof candidate.id !== "string" ||
		typeof candidate.modelId !== "string" ||
		typeof candidate.providerId !== "string" ||
		typeof candidate.completedAt !== "string" ||
		typeof candidate.title !== "string" ||
		(candidate.source !== "experience-edit" && candidate.source !== "smoke-test") ||
		typeof candidate.cost !== "number"
	) {
		return null;
	}

	const tokens =
		candidate.tokens && typeof candidate.tokens === "object"
			? (candidate.tokens as Record<string, unknown>)
			: {};

	return {
		completedAt: candidate.completedAt,
		cost: candidate.cost,
		id: candidate.id,
		modelId: candidate.modelId,
		providerId: candidate.providerId,
		requests: typeof candidate.requests === "number" ? candidate.requests : 1,
		source: candidate.source,
		title: candidate.title,
		tokens: {
			cacheRead: typeof tokens.cacheRead === "number" ? tokens.cacheRead : 0,
			cacheWrite: typeof tokens.cacheWrite === "number" ? tokens.cacheWrite : 0,
			input: typeof tokens.input === "number" ? tokens.input : 0,
			output: typeof tokens.output === "number" ? tokens.output : 0,
			reasoning: typeof tokens.reasoning === "number" ? tokens.reasoning : 0,
			total: typeof tokens.total === "number" ? tokens.total : 0,
		},
	};
}

async function ensureUsageDirectory() {
	await mkdir(OPENCODE_LOCAL_DATA_DIR, {
		recursive: true,
		mode: 0o700,
	});
	await chmod(OPENCODE_LOCAL_DATA_DIR, 0o700);
}

async function readUsageEntries(): Promise<OpencodeUsageEntry[]> {
	try {
		const content = await readFile(OPENCODE_USAGE_HISTORY_PATH, "utf8");
		const parsed = JSON.parse(content) as unknown;

		return Array.isArray(parsed)
			? parsed
					.map(normalizeUsageEntry)
					.filter((entry): entry is OpencodeUsageEntry => Boolean(entry))
			: [];
	} catch (error) {
		if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
			return [];
		}

		return [];
	}
}

async function writeUsageEntries(entries: OpencodeUsageEntry[]) {
	await ensureUsageDirectory();
	await writeFile(OPENCODE_USAGE_HISTORY_PATH, `${JSON.stringify(entries, null, 2)}\n`, {
		encoding: "utf8",
		mode: 0o600,
	});
	await chmod(OPENCODE_USAGE_HISTORY_PATH, 0o600);
}

function createEmptyPoints() {
	const formatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
	return Array.from({ length: 7 }, (_, index) => {
		const date = new Date();
		date.setHours(0, 0, 0, 0);
		date.setDate(date.getDate() - (6 - index));

		return {
			dateKey: date.toISOString().slice(0, 10),
			label: formatter.format(date),
			requests: 0,
			spend: 0,
		};
	});
}

export async function recordOpencodeUsage(entry: OpencodeUsageEntry) {
	const entries = await readUsageEntries();
	const nextEntries = [...entries, entry]
		.sort((left, right) => left.completedAt.localeCompare(right.completedAt))
		.slice(-MAX_USAGE_ENTRIES);

	await writeUsageEntries(nextEntries);
}

export async function getOpencodeUsageSummary(): Promise<OpencodeUsageSummary> {
	const entries = await readUsageEntries();
	const sevenDayPoints = createEmptyPoints();
	const pointMap = new Map(sevenDayPoints.map((point) => [point.dateKey, point]));
	const windowStart = new Date(sevenDayPoints[0]?.dateKey ?? new Date().toISOString());
	const recentEntries = entries.filter((entry) => new Date(entry.completedAt) >= windowStart);

	for (const entry of recentEntries) {
		const dateKey = entry.completedAt.slice(0, 10);
		const point = pointMap.get(dateKey);

		if (!point) {
			continue;
		}

		point.requests += entry.requests;
		point.spend += entry.cost;
	}

	const totalSpend = recentEntries.reduce((sum, entry) => sum + entry.cost, 0);
	const totalRequests = recentEntries.reduce((sum, entry) => sum + entry.requests, 0);

	const modelMap = new Map<string, UsageModelSpend>();

	for (const entry of recentEntries) {
		const current = modelMap.get(entry.modelId) ?? {
			modelId: entry.modelId,
			requestCount: 0,
			share: 0,
			spend: 0,
		};

		current.requestCount += entry.requests;
		current.spend += entry.cost;
		modelMap.set(entry.modelId, current);
	}

	const modelBreakdown = [...modelMap.values()]
		.sort((left, right) => right.spend - left.spend)
		.map((entry) => ({
			...entry,
			share: totalSpend > 0 ? entry.spend / totalSpend : 0,
		}));

	return {
		lastUpdatedAt: recentEntries.at(-1)?.completedAt,
		modelBreakdown,
		points: sevenDayPoints.map(({ label, requests, spend }) => ({
			label,
			requests,
			spend: Number(spend.toFixed(4)),
		})),
		totalRequests,
		totalSpend: Number(totalSpend.toFixed(6)),
	};
}
