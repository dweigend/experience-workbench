import {
	listExperienceBuilderWorkspaceOptions,
} from "$lib/experiences/builder.server";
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
	const selectedExperienceId = url.searchParams.get("experience") ?? experiences[0]?.id ?? "";
	const selectedExperience =
		experiences.find((experience) => experience.id === selectedExperienceId) ?? experiences[0];
	const requestedModuleId = url.searchParams.get("module") ?? "";
	const selectedModuleId = selectedExperience?.modules.some((module) => module.id === requestedModuleId)
		? requestedModuleId
		: (selectedExperience?.modules[0]?.id ?? "");

	return {
		defaultModelId: settings.model.modelId,
		experiences,
		opencodeStatus,
		openrouterStatus,
		selectedExperienceId: selectedExperience?.id ?? "",
		selectedModuleId,
	};
};
