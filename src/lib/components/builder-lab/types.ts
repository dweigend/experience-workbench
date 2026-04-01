import type { ExperienceBuilderModuleId } from "$lib/experiences/builder";
import type { BuilderIntentPlannerStrategyId } from "$lib/opencode/builder-intent-planner";

export interface BuilderLabModuleOption {
	id: ExperienceBuilderModuleId;
	title: string;
	fileName: string;
}

export interface BuilderLabExperienceOption {
	id: string;
	name: string;
	modules: BuilderLabModuleOption[];
}

export interface BuilderLabPlannerStrategyOption {
	id: BuilderIntentPlannerStrategyId;
	label: string;
	description: string;
}

export interface BuilderLabExecutionSummary {
	changedFiles: string[];
	fileName: string;
	statusLabel: string;
	validationOk: boolean;
}
