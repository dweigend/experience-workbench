import { fail } from "@sveltejs/kit";

import {
	getExperienceBuilderModuleDefinition,
	type ExperienceBuilderModuleId,
} from "$lib/experiences/builder";
import { listExperienceBuilderWorkspaceOptions } from "$lib/experiences/builder.server";
import {
	buildBuilderIntentPlannerToken,
	isBuilderIntentPlannerStrategyId,
	listBuilderIntentPlannerStrategies,
	planBuilderIntent,
	type BuilderIntentPlannerStrategyId,
} from "$lib/opencode/builder-intent-planner";
import { BUILDER_INTENT_PLANNER_FIXTURES } from "$lib/opencode/builder-intent-planner-fixtures";
import { runBuilderEdit } from "$lib/opencode/builder-v1-run.server";
import { isOpenRouterCredentialError } from "$lib/opencode/openrouter-errors.server";
import type { Actions, PageServerLoad } from "./$types";

function createPlannerError(input: {
	message: string;
	prompt: string;
	selectedExperienceId: string;
	selectedModuleId: string;
	selectedStrategyId: string;
	status?: number;
}) {
	return fail(input.status ?? 400, {
		plannerError: input.message,
		prompt: input.prompt,
		selectedExperienceId: input.selectedExperienceId,
		selectedModuleId: input.selectedModuleId,
		selectedStrategyId: input.selectedStrategyId,
	});
}

async function resolvePlannerRequest(input: {
	experienceId: string;
	moduleId: string;
	prompt: string;
	strategyId: string;
}) {
	const prompt = input.prompt.trim();

	if (!prompt) {
		throw new Error("A prompt is required.");
	}

	if (!isBuilderIntentPlannerStrategyId(input.strategyId)) {
		throw new Error("Choose a valid planner strategy.");
	}

	const experiences = await listExperienceBuilderWorkspaceOptions();
	const selectedExperience =
		experiences.find((experience) => experience.id === input.experienceId) ?? null;

	if (!selectedExperience) {
		throw new Error("Choose a valid experience.");
	}

	const selectedModule =
		selectedExperience.modules.find((module) => module.id === input.moduleId) ?? null;

	if (!selectedModule) {
		throw new Error("Choose a valid current module.");
	}

	const availableModules = selectedExperience.modules.map((module) =>
		getExperienceBuilderModuleDefinition(module.id),
	);

	return {
		availableModules,
		experience: selectedExperience,
		moduleId: selectedModule.id,
		prompt,
		strategyId: input.strategyId,
	};
}

function buildPlannerState(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
	prompt: string;
	strategyId: BuilderIntentPlannerStrategyId;
}) {
	return {
		plannerToken: buildBuilderIntentPlannerToken({
			currentModuleId: input.moduleId,
			experienceId: input.experienceId,
			prompt: input.prompt,
			strategyId: input.strategyId,
		}),
		prompt: input.prompt,
		selectedExperienceId: input.experienceId,
		selectedModuleId: input.moduleId,
		selectedStrategyId: input.strategyId,
	};
}

export const load: PageServerLoad = async ({ parent, url }) => {
	const data = await parent();
	const requestedStrategyId = url.searchParams.get("strategy") ?? "metadata-first";

	return {
		defaultStrategyId: isBuilderIntentPlannerStrategyId(requestedStrategyId)
			? requestedStrategyId
			: "metadata-first",
		plannerFixtures: BUILDER_INTENT_PLANNER_FIXTURES,
		plannerStrategies: listBuilderIntentPlannerStrategies(),
		selectedExperienceId: data.selectedExperienceId,
		selectedModuleId: data.selectedModuleId,
	};
};

export const actions: Actions = {
	checkPrompt: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const prompt = String(formData.get("prompt") ?? "");
		const strategyId = String(formData.get("strategyId") ?? "").trim();

		try {
			const resolved = await resolvePlannerRequest({
				experienceId,
				moduleId,
				prompt,
				strategyId,
			});
			const plannerResult = planBuilderIntent({
				availableModules: resolved.availableModules,
				currentModuleId: resolved.moduleId,
				experienceId,
				prompt: resolved.prompt,
				strategyId: resolved.strategyId,
			});

			return {
				...buildPlannerState({
					experienceId,
					moduleId: resolved.moduleId,
					prompt: resolved.prompt,
					strategyId: resolved.strategyId,
				}),
				plannerResult,
			};
		} catch (error) {
			return createPlannerError({
				message: error instanceof Error ? error.message : "Planner check failed.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
				selectedStrategyId: strategyId,
			});
		}
	},
	executePrompt: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const prompt = String(formData.get("prompt") ?? "");
		const strategyId = String(formData.get("strategyId") ?? "").trim();

		let resolved:
			| Awaited<ReturnType<typeof resolvePlannerRequest>>
			| null = null;

		try {
			resolved = await resolvePlannerRequest({
				experienceId,
				moduleId,
				prompt,
				strategyId,
			});
			const plannerResult = planBuilderIntent({
				availableModules: resolved.availableModules,
				currentModuleId: resolved.moduleId,
				experienceId,
				prompt: resolved.prompt,
				strategyId: resolved.strategyId,
			});

			if (!plannerResult.canExecuteDirectly || plannerResult.classification !== "local-current") {
				return createPlannerError({
					message: "Direct execution is allowed only when the prompt stays inside the current module.",
					prompt: resolved.prompt,
					selectedExperienceId: experienceId,
					selectedModuleId: resolved.moduleId,
					selectedStrategyId: resolved.strategyId,
					status: 400,
				});
			}

			const result = await runBuilderEdit({
				experienceId,
				moduleId: resolved.moduleId,
				prompt: resolved.prompt,
			});

			return {
				...buildPlannerState({
					experienceId,
					moduleId: resolved.moduleId,
					prompt: resolved.prompt,
					strategyId: resolved.strategyId,
				}),
				builderMessage: result.record.validation.ok
					? `${result.record.fileName} updated.`
					: "Builder run finished. Review validation output.",
				executionSummary: {
					changedFiles: result.record.changedFiles,
					fileName: result.record.fileName,
					statusLabel: result.record.validation.ok ? "Validation passed" : "Needs review",
					validationOk: result.record.validation.ok,
				},
				plannerResult,
			};
		} catch (error) {
			return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
				builderError:
					error instanceof Error ? error.message : "Builder execution from the lab failed.",
				prompt: resolved?.prompt ?? prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: resolved?.moduleId ?? moduleId,
				selectedStrategyId:
					resolved?.strategyId ?? (isBuilderIntentPlannerStrategyId(strategyId)
						? strategyId
						: "metadata-first"),
			});
		}
	},
};
