import { access, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { join } from "node:path";

import {
	createExperienceBuilderModuleStub,
	detectExperienceBuilderStructure,
	getExperienceBuilderModuleDefinition,
	listAddableExperienceBuilderModules,
	listExperienceBuilderModules,
	type ExperienceBuilderModuleId,
	type ExperienceBuilderModuleSelection,
	type ExperienceBuilderStructure,
} from "./builder";
import {
	listExperienceWorkspaceOptions,
	resolveExperienceDirectory,
} from "./discovery.server";

export interface ExperienceBuilderWorkspaceOption {
	id: string;
	name: string;
	files: string[];
	modules: ExperienceBuilderModuleSelection[];
	addableModules: ExperienceBuilderModuleSelection[];
	structure: ExperienceBuilderStructure;
}

export async function listExperienceBuilderWorkspaceOptions(): Promise<
	ExperienceBuilderWorkspaceOption[]
> {
	const experiences = await listExperienceWorkspaceOptions();

	return experiences.map((experience) => ({
		...experience,
		modules: listExperienceBuilderModules(experience.files),
		addableModules: listAddableExperienceBuilderModules(experience.files),
		structure: detectExperienceBuilderStructure(experience.files),
	}));
}

export async function addExperienceBuilderModule(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
}): Promise<{ fileName: string; title: string }> {
	const module = getExperienceBuilderModuleDefinition(input.moduleId);

	if (!module.canAdd) {
		throw new Error(`Module "${module.title}" cannot be added through the builder.`);
	}

	const filePath = join(resolveExperienceDirectory(input.experienceId), module.fileName);

	try {
		await access(filePath, constants.F_OK);
		throw new Error(`File "${module.fileName}" already exists.`);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
			throw error;
		}
	}

	await writeFile(filePath, createExperienceBuilderModuleStub(input.moduleId), "utf8");

	return {
		fileName: module.fileName,
		title: module.title,
	};
}
