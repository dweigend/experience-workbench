import {
	type ExperienceBuilderModuleDefinition,
	type ExperienceBuilderModuleId,
	getExperienceBuilderModuleDefinition,
} from "$lib/experiences/builder";

export type BuilderIntentPlannerStrategyId = "metadata-first" | "rules-strict";
export type BuilderIntentClassification = "global" | "local-current" | "local-other";
export type BuilderIntentNextAction = "review_plan" | "run_here" | "switch_module";

export interface BuilderIntentPlannerStrategyOption {
	id: BuilderIntentPlannerStrategyId;
	label: string;
	description: string;
}

export interface BuilderIntentPlanInput {
	experienceId: string;
	currentModuleId: ExperienceBuilderModuleId;
	prompt: string;
	strategyId: BuilderIntentPlannerStrategyId;
	availableModules: ExperienceBuilderModuleDefinition[];
}

export interface BuilderIntentPlanCandidate {
	moduleId: ExperienceBuilderModuleId;
	score: number;
	matchedTerms: string[];
}

export interface BuilderIntentPlanResult {
	strategyId: BuilderIntentPlannerStrategyId;
	normalizedIntent: string;
	classification: BuilderIntentClassification;
	recommendedModuleId: ExperienceBuilderModuleId;
	candidateModuleIds: ExperienceBuilderModuleId[];
	nextAction: BuilderIntentNextAction;
	canExecuteDirectly: boolean;
	rationale: string;
	whyNot: string | null;
	candidates: BuilderIntentPlanCandidate[];
}

interface BuilderIntentScoredModule {
	module: ExperienceBuilderModuleDefinition;
	matchedTerms: string[];
	score: number;
}

interface BuilderIntentPlannerStrategy {
	id: BuilderIntentPlannerStrategyId;
	label: string;
	description: string;
	scoreModules(input: BuilderIntentPlanInput): BuilderIntentScoredModule[];
}

const STOP_WORDS = new Set([
	"a",
	"about",
	"add",
	"all",
	"an",
	"and",
	"are",
	"at",
	"be",
	"behavior",
	"builder",
	"by",
	"change",
	"code",
	"current",
	"do",
	"edit",
	"experience",
	"file",
	"for",
	"from",
	"here",
	"if",
	"in",
	"into",
	"is",
	"it",
	"keep",
	"layer",
	"make",
	"module",
	"more",
	"not",
	"of",
	"on",
	"only",
	"or",
	"overall",
	"scene",
	"should",
	"stay",
	"task",
	"that",
	"the",
	"this",
	"to",
	"use",
	"want",
	"with",
	"world",
]);

const GLOBAL_INTENT_TOKENS = new Set([
	"across",
	"all",
	"entire",
	"everything",
	"global",
	"overall",
	"scene",
	"whole",
	"world",
]);

const STRATEGIES: BuilderIntentPlannerStrategy[] = [
	{
		id: "metadata-first",
		label: "Metadata first",
		description:
			"Ranks modules using the full builder metadata surface, then falls back to the current module when ownership stays ambiguous.",
		scoreModules: (input) =>
			scoreModulesFromMetadata(input.availableModules, normalizePrompt(input.prompt), {
				currentModuleId: input.currentModuleId,
				currentModuleBias: 0.75,
				includeDescription: true,
				includeReferences: true,
				includeRules: true,
				includePromptHints: true,
				strictThreshold: 0.85,
			}),
	},
	{
		id: "rules-strict",
		label: "Rules strict",
		description:
			"Relies more heavily on module rules and prompt hints, and escalates to global sooner when several modules look equally relevant.",
		scoreModules: (input) =>
			scoreModulesFromMetadata(input.availableModules, normalizePrompt(input.prompt), {
				currentModuleId: input.currentModuleId,
				currentModuleBias: 0.1,
				includeDescription: false,
				includeReferences: false,
				includeRules: true,
				includePromptHints: true,
				strictThreshold: 1.1,
			}),
	},
];

export function listBuilderIntentPlannerStrategies(): BuilderIntentPlannerStrategyOption[] {
	return STRATEGIES.map(({ id, label, description }) => ({
		id,
		label,
		description,
	}));
}

export function isBuilderIntentPlannerStrategyId(
	value: string,
): value is BuilderIntentPlannerStrategyId {
	return STRATEGIES.some((strategy) => strategy.id === value);
}

export function normalizePrompt(prompt: string): string {
	return prompt.replace(/\s+/g, " ").trim();
}

export function buildBuilderIntentPlannerToken(input: {
	currentModuleId: ExperienceBuilderModuleId;
	experienceId: string;
	prompt: string;
	strategyId: BuilderIntentPlannerStrategyId;
}): string {
	return [
		input.experienceId,
		input.currentModuleId,
		input.strategyId,
		normalizePrompt(input.prompt).toLowerCase(),
	].join("::");
}

export function planBuilderIntent(input: BuilderIntentPlanInput): BuilderIntentPlanResult {
	const strategy = STRATEGIES.find((entry) => entry.id === input.strategyId);

	if (!strategy) {
		throw new Error(`Unknown builder intent planner strategy "${input.strategyId}".`);
	}

	const normalizedIntent = normalizePrompt(input.prompt);
	const currentModule = getExperienceBuilderModuleDefinition(input.currentModuleId);
	const rankedModules = strategy
		.scoreModules({
			...input,
			prompt: normalizedIntent,
		})
		.sort((left, right) => right.score - left.score);

	if (rankedModules.length === 0) {
		return {
			canExecuteDirectly: true,
			candidateModuleIds: [currentModule.id],
			candidates: [],
			classification: "local-current",
			nextAction: "run_here",
			normalizedIntent,
			rationale:
				"No strong ownership keywords were found in the prompt, so the safest first guess is to stay in the current module.",
			recommendedModuleId: currentModule.id,
			strategyId: strategy.id,
			whyNot: null,
		};
	}

	const topCandidate = rankedModules[0];
	const secondCandidate = rankedModules[1] ?? null;
	const broadIntent = hasGlobalLanguage(normalizedIntent);
	const strongCandidates = rankedModules.filter((candidate) => candidate.score >= 1.25);
	const closeCompetition =
		secondCandidate !== null && secondCandidate.score >= topCandidate.score * 0.72;
	const shouldEscalateToGlobal =
		(broadIntent && strongCandidates.length >= 2) ||
		(closeCompetition && strongCandidates.length >= 2);

	if (shouldEscalateToGlobal) {
		const candidateModuleIds = strongCandidates.map((candidate) => candidate.module.id);
		const candidateTitles = candidateModuleIds.map(
			(moduleId) => getExperienceBuilderModuleDefinition(moduleId).title,
		);

		return {
			canExecuteDirectly: false,
			candidateModuleIds,
			candidates: strongCandidates.map(toPlanCandidate),
			classification: "global",
			nextAction: "review_plan",
			normalizedIntent,
			rationale: `The prompt spreads across ${candidateTitles.join(", ")}, so it looks broader than one file-scoped edit.`,
			recommendedModuleId: topCandidate.module.id,
			strategyId: strategy.id,
			whyNot:
				"The current Builder flow can execute only one selected file. Review the suggested scope before editing.",
		};
	}

	const classification: BuilderIntentClassification =
		topCandidate.module.id === input.currentModuleId ? "local-current" : "local-other";

	return {
		canExecuteDirectly: classification === "local-current",
		candidateModuleIds: rankedModules.slice(0, 3).map((candidate) => candidate.module.id),
		candidates: rankedModules.slice(0, 3).map(toPlanCandidate),
		classification,
		nextAction: classification === "local-current" ? "run_here" : "switch_module",
		normalizedIntent,
		rationale:
			classification === "local-current"
				? `The prompt aligns most strongly with ${topCandidate.module.fileName}, so it can stay inside the current file scope.`
				: `The prompt aligns more strongly with ${topCandidate.module.fileName} than ${currentModule.fileName}, so a module switch is the safer next step.`,
		recommendedModuleId: topCandidate.module.id,
		strategyId: strategy.id,
		whyNot:
			classification === "local-other"
				? "The current module is not the strongest ownership match for this prompt."
				: null,
	};
}

function toPlanCandidate(candidate: BuilderIntentScoredModule): BuilderIntentPlanCandidate {
	return {
		matchedTerms: candidate.matchedTerms,
		moduleId: candidate.module.id,
		score: Number(candidate.score.toFixed(2)),
	};
}

function scoreModulesFromMetadata(
	modules: ExperienceBuilderModuleDefinition[],
	prompt: string,
	options: {
		currentModuleId: ExperienceBuilderModuleId;
		currentModuleBias: number;
		includeDescription: boolean;
		includePromptHints: boolean;
		includeReferences: boolean;
		includeRules: boolean;
		strictThreshold: number;
	},
): BuilderIntentScoredModule[] {
	const promptTokens = tokenize(prompt);
	const keywordMap = new Map<
		ExperienceBuilderModuleId,
		{
			keywords: Set<string>;
			module: ExperienceBuilderModuleDefinition;
		}
	>();
	const documentFrequency = new Map<string, number>();

	for (const module of modules) {
		const keywords = buildModuleKeywordSet(module, options);
		keywordMap.set(module.id, {
			keywords,
			module,
		});

		for (const keyword of keywords) {
			documentFrequency.set(keyword, (documentFrequency.get(keyword) ?? 0) + 1);
		}
	}

	return modules
		.map((module) => {
			const metadata = keywordMap.get(module.id);

			if (!metadata) {
				return null;
			}

			let score = 0;
			const matchedTerms = new Set<string>();

			for (const token of promptTokens) {
				if (!metadata.keywords.has(token)) {
					continue;
				}

				const frequency = documentFrequency.get(token) ?? 1;
				score += 1 + 1 / frequency;
				matchedTerms.add(token);
			}

			for (const alias of buildExactAliases(module)) {
				if (!alias || !prompt.includes(alias)) {
					continue;
				}

				score += 1.2;
				matchedTerms.add(alias.replace(/\.ts$/, ""));
			}

			if (module.id === options.currentModuleId) {
				score += options.currentModuleBias;
			}

			return score >= options.strictThreshold
				? {
						matchedTerms: [...matchedTerms].slice(0, 4),
						module,
						score,
					}
				: null;
		})
		.filter((candidate): candidate is BuilderIntentScoredModule => candidate !== null);
}

function buildModuleKeywordSet(
	module: ExperienceBuilderModuleDefinition,
	options: {
		includeDescription: boolean;
		includePromptHints: boolean;
		includeReferences: boolean;
		includeRules: boolean;
	},
): Set<string> {
	const parts = [module.id, module.title, module.fileName];

	if (options.includeDescription) {
		parts.push(module.description);
	}

	if (options.includeRules) {
		parts.push(...module.rules.filter((rule) => !rule.toLowerCase().startsWith("do not ")));
	}

	if (options.includePromptHints) {
		parts.push(...module.promptHints);
	}

	if (options.includeReferences) {
		parts.push(...module.referenceFileNames);
	}

	return new Set(parts.flatMap((part) => tokenize(part)));
}

function buildExactAliases(module: ExperienceBuilderModuleDefinition): string[] {
	return [module.id, module.fileName.toLowerCase(), module.title.toLowerCase()];
}

function hasGlobalLanguage(prompt: string): boolean {
	return tokenize(prompt).some((token) => GLOBAL_INTENT_TOKENS.has(token));
}

function tokenize(input: string): string[] {
	return input
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim()
		.split(/\s+/)
		.filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}
