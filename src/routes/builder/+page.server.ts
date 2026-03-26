import { fail } from "@sveltejs/kit";

import {
	getExperienceBuilderModuleDefinition,
	type ExperienceBuilderModuleId,
} from "$lib/experiences/builder";
import {
	addExperienceBuilderModule,
	listExperienceBuilderWorkspaceOptions,
} from "$lib/experiences/builder.server";
import { createExperienceScaffold } from "$lib/experiences/scaffold.server";
import { getLocalOpencodeStatus } from "$lib/opencode/local-instance.server";
import { draftExperienceWithOpencode } from "$lib/opencode/draft-experience-with-opencode.server";
import { readOpencodeSettings } from "$lib/opencode/opencode-settings-store.server";
import { editExperienceModuleWithOpencode } from "$lib/opencode/edit-experience-module-with-opencode.server";
import { getOpenRouterStatus } from "$lib/opencode/openrouter-auth.server";
import { isOpenRouterCredentialError } from "$lib/opencode/openrouter-errors.server";
import type { Actions } from "./$types";

function isExperienceBuilderModuleId(value: string): value is ExperienceBuilderModuleId {
	try {
		getExperienceBuilderModuleDefinition(value as ExperienceBuilderModuleId);
		return true;
	} catch {
		return false;
	}
}

export async function load({ url }) {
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
}

export const actions: Actions = {
	createExperience: async ({ request }) => {
		const formData = await request.formData();
		const title = String(formData.get("title") ?? "").trim();
		const keywords = String(formData.get("keywords") ?? "").trim();
		const author = String(formData.get("author") ?? "").trim();

		if (!title) {
			return fail(400, {
				createExperienceError: "Bitte einen Titel eingeben.",
				title,
				keywords,
				author,
			});
		}

		const created = await createExperienceScaffold({
			title,
			keywords,
			author,
		});

		try {
			const draft = await draftExperienceWithOpencode({
				experienceId: created.id,
				title: created.name,
				keywords: created.keywords,
			});

			return {
				author,
				createExperienceMessage: draft.answer,
				keywords,
				selectedExperienceId: created.id,
				selectedModuleId: "manifest",
				title,
			};
		} catch (error) {
			return {
				author,
				createExperienceMessage:
					error instanceof Error
						? error.message
						: "Experience wurde erstellt, aber OpenCode konnte den Scaffold nicht ergänzen.",
				keywords,
				selectedExperienceId: created.id,
				selectedModuleId: "manifest",
				title,
			};
		}
	},
	addModule: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();

		if (!experienceId || !isExperienceBuilderModuleId(moduleId)) {
			return fail(400, {
				moduleError: "Experience und gültiges Modul sind erforderlich.",
				selectedExperienceId: experienceId,
			});
		}

		try {
			const created = await addExperienceBuilderModule({
				experienceId,
				moduleId,
			});

			return {
				moduleMessage: `${created.title} hinzugefügt.`,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			};
		} catch (error) {
			return fail(400, {
				moduleError: error instanceof Error ? error.message : "Modul konnte nicht angelegt werden.",
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}
	},
	editModule: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const prompt = String(formData.get("prompt") ?? "").trim();

		if (!experienceId || !isExperienceBuilderModuleId(moduleId) || !prompt) {
			return fail(400, {
				error: "Experience, Modul und Prompt sind erforderlich.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}

		try {
			const result = await editExperienceModuleWithOpencode({
				experienceId,
				moduleId,
				prompt,
			});

			return {
				answer: result.answer,
				changedFiles: result.changedFiles,
				prompt,
				responseCost: result.cost,
				responseModelID: result.modelID,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			};
		} catch (error) {
			return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
				error: error instanceof Error ? error.message : "OpenCode request failed.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}
	},
};
