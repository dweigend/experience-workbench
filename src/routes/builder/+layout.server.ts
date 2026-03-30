import { listExperienceBuilderWorkspaceOptions } from "$lib/experiences/builder.server";
import { getLocalOpencodeStatus } from "$lib/opencode/local-instance.server";
import { readOpencodeSettings } from "$lib/opencode/opencode-settings-store.server";
import { getOpenRouterStatus } from "$lib/opencode/openrouter-auth.server";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ url }) => {
	const [experiences, opencodeStatus, openrouterStatus, settings] = await Promise.all([
		listExperienceBuilderWorkspaceOptions(),
		getLocalOpencodeStatus(),
		getOpenRouterStatus(),
		readOpencodeSettings(),
	]);
	const defaultExperience =
		experiences.find(
			(experience) => experience.previewAvailable && experience.primaryModules.length > 0,
		) ??
		experiences.find((experience) => experience.primaryModules.length > 0) ??
		experiences.find(
			(experience) => experience.previewAvailable && experience.visibleModules.length > 0,
		) ??
		experiences.find((experience) => experience.visibleModules.length > 0) ??
		experiences.find(
			(experience) => experience.previewAvailable && experience.modules.length > 0,
		) ??
		experiences.find((experience) => experience.modules.length > 0) ??
		experiences.find((experience) => experience.previewAvailable) ??
		experiences[0];
	const selectedExperienceId = url.searchParams.get("experience") ?? defaultExperience?.id ?? "";
	const selectedExperience =
		experiences.find((experience) => experience.id === selectedExperienceId) ?? defaultExperience;
	const requestedModuleId = url.searchParams.get("module") ?? "";
	const selectedModuleId = selectedExperience?.modules.some(
		(module) => module.id === requestedModuleId,
	)
		? requestedModuleId
		: (selectedExperience?.primaryModules[0]?.id ??
			selectedExperience?.secondaryModules[0]?.id ??
			selectedExperience?.visibleModules[0]?.id ??
			selectedExperience?.advancedModules[0]?.id ??
			"");

	return {
		defaultModelId: settings.model.modelId,
		experiences,
		opencodeStatus,
		openrouterStatus,
		selectedExperienceId: selectedExperience?.id ?? "",
		selectedModuleId,
	};
};
