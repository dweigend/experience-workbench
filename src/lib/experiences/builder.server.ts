// Adapts canonical builder metadata into server-friendly workspace data for the
// builder route. Keep discovery and module grouping here so route loads do not
// need to understand builder structure internals.

import {
	detectExperienceBuilderStructure,
	type ExperienceBuilderModuleId,
	type ExperienceBuilderModuleSelection,
	type ExperienceBuilderStructure,
	getExperienceBuilderModuleDefinition,
	listAdvancedExperienceBuilderModules,
	listExperienceBuilderModules,
	listPrimaryExperienceBuilderModules,
	listSecondaryExperienceBuilderModules,
	listVisibleExperienceBuilderModules,
} from "./builder";
import { listExperienceWorkspaceOptions } from "./discovery.server";
import type { ParameterDef } from "./types";

export interface ExperienceBuilderWorkspaceOption {
	id: string;
	name: string;
	files: string[];
	previewAvailable: boolean;
	modules: ExperienceBuilderModuleSelection[];
	visibleModules: ExperienceBuilderModuleSelection[];
	primaryModules: ExperienceBuilderModuleSelection[];
	secondaryModules: ExperienceBuilderModuleSelection[];
	advancedModules: ExperienceBuilderModuleSelection[];
	structure: ExperienceBuilderStructure;
}

/** Lists builder-ready workspace options derived from discovery plus module metadata. */
export async function listExperienceBuilderWorkspaceOptions(): Promise<
	ExperienceBuilderWorkspaceOption[]
> {
	const experiences = await listExperienceWorkspaceOptions();

	return experiences.map((experience) => ({
		...experience,
		modules: listExperienceBuilderModules(experience.files),
		visibleModules: listVisibleExperienceBuilderModules(experience.files),
		primaryModules: listPrimaryExperienceBuilderModules(experience.files),
		secondaryModules: listSecondaryExperienceBuilderModules(experience.files),
		advancedModules: listAdvancedExperienceBuilderModules(experience.files),
		structure: detectExperienceBuilderStructure(experience.files),
	}));
}

/** Placeholder for future module-specific control projection in the builder UI. */
export function listExperienceBuilderModuleParameters(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
}): ParameterDef[] {
	getExperienceBuilderModuleDefinition(input.moduleId);
	return [];
}
