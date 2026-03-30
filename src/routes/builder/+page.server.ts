// Owns the `/builder` route actions and load logic. Keep this page focused on
// HTTP concerns while discovery, file access, and OpenCode builder
// orchestration stay in dedicated server modules.

import { fail, redirect } from "@sveltejs/kit";

import {
	type ExperienceBuilderModuleId,
	getExperienceBuilderModuleDefinition,
} from "$lib/experiences/builder";
import { listExperienceBuilderModuleParameters } from "$lib/experiences/builder.server";
import { createExperienceScaffold } from "$lib/experiences/scaffold.server";
import {
	ExperienceSourceConflictError,
	readExperienceBuilderModuleSource,
	writeExperienceBuilderModuleSource,
} from "$lib/experiences/source.server";
import {
	listBuilderRestorePoints,
	restoreLatestBuilderRestorePoint,
} from "$lib/opencode/builder-v1-checkpoints.server";
import {
	improveBuilderPrompt,
	runBuilderEdit,
	runBuilderFix,
} from "$lib/opencode/builder-v1-run.server";
import {
	type BuilderRunRecord,
	readBuilderRunRecord,
	writeBuilderRunRecord,
} from "$lib/opencode/builder-v1-runs.server";
import { draftExperienceWithOpencode } from "$lib/opencode/draft-experience-with-opencode.server";
import { readOpencodeSettings } from "$lib/opencode/opencode-settings-store.server";
import { isOpenRouterCredentialError } from "$lib/opencode/openrouter-errors.server";
import type { Actions, PageServerLoad } from "./$types";

/** Narrows free-form input to a known builder module id. */
function isExperienceBuilderModuleId(value: string): value is ExperienceBuilderModuleId {
	try {
		getExperienceBuilderModuleDefinition(value as ExperienceBuilderModuleId);
		return true;
	} catch {
		return false;
	}
}

/** Builds the canonical builder URL for one experience/module selection. */
function buildBuilderHref(experienceId: string, moduleId: string): string {
	const searchParams = new URLSearchParams({
		experience: experienceId,
		module: moduleId,
	});

	return `/builder?${searchParams.toString()}`;
}

/** Normalizes interrupted async runs into a clearer failed display state. */
function normalizeBuilderRunForDisplay(run: BuilderRunRecord | null): BuilderRunRecord | null {
	if (!run || run.status !== "running") {
		return run;
	}

	return {
		...run,
		errorMessage:
			run.errorMessage ??
			"A previous async builder run did not finalize. Re-run the edit in synchronous mode.",
		status: "failed",
		validation: {
			ok: false,
			steps: [
				{
					command: "builder-sync",
					ok: false,
					output:
						"A previous async builder run did not finalize. Re-run the edit in synchronous mode.",
				},
			],
		},
	};
}

export const actions: Actions = {
	createExperience: async ({ request }) => {
		const formData = await request.formData();
		const title = String(formData.get("title") ?? "").trim() || "Untitled Experience";
		const description = String(formData.get("description") ?? "").trim();
		const keywords = String(formData.get("keywords") ?? "").trim();
		const author = String(formData.get("author") ?? "").trim();

		const created = await createExperienceScaffold({
			title,
			description,
			keywords,
			author,
		});

		try {
			await draftExperienceWithOpencode({
				experienceId: created.id,
				title: created.name,
				description,
				keywords: created.keywords,
			});
		} catch (error) {
			console.error("Failed to draft scaffold with OpenCode", error);
		}

		throw redirect(303, buildBuilderHref(created.id, "terrain"));
	},
	improveBuilderPrompt: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const prompt = String(formData.get("prompt") ?? "").trim();

		if (!experienceId || !isExperienceBuilderModuleId(moduleId) || !prompt) {
			return fail(400, {
				builderError: "Experience, module, and prompt are required.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}

		try {
			const optimizedPrompt = await improveBuilderPrompt({
				experienceId,
				moduleId,
				rawPrompt: prompt,
			});

			return {
				builderMessage: "Prompt improved.",
				optimizedPrompt,
				prompt: optimizedPrompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			};
		} catch (error) {
			return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
				builderError: error instanceof Error ? error.message : "Prompt improvement failed.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}
	},
	runBuilderPrompt: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const prompt = String(formData.get("prompt") ?? "").trim();

		if (!experienceId || !isExperienceBuilderModuleId(moduleId) || !prompt) {
			return fail(400, {
				builderError: "Experience, module, and prompt are required.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}

		try {
			const result = await runBuilderEdit({
				experienceId,
				moduleId,
				prompt,
			});

			return {
				builderMessage: result.record.validation.ok
					? `${result.record.fileName} updated.`
					: "Builder run finished. Review validation output.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			};
		} catch (error) {
			return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
				builderError: error instanceof Error ? error.message : "Builder run failed.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}
	},
	fixBuilderPrompt: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const prompt = String(formData.get("prompt") ?? "").trim();

		if (!experienceId || !isExperienceBuilderModuleId(moduleId)) {
			return fail(400, {
				builderError: "Experience and module are required.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}

		try {
			const result = await runBuilderFix({
				experienceId,
				moduleId,
			});

			return {
				builderMessage: result.record.validation.ok
					? "Fix run finished."
					: "Fix run finished. Review validation output.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			};
		} catch (error) {
			return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
				builderError: error instanceof Error ? error.message : "Fix run failed.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}
	},
	rollbackBuilderPrompt: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const prompt = String(formData.get("prompt") ?? "").trim();

		if (!experienceId || !isExperienceBuilderModuleId(moduleId)) {
			return fail(400, {
				builderError: "Experience and module are required.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}

		let restorePoint: Awaited<ReturnType<typeof restoreLatestBuilderRestorePoint>>;

		try {
			restorePoint = await restoreLatestBuilderRestorePoint({
				experienceId,
				moduleId,
			});

			await writeBuilderRunRecord({
				answer: `Restored ${restorePoint.fileName} from restore point ${restorePoint.createdAt}.`,
				changedFiles: [`src/lib/experiences/${experienceId}/${restorePoint.fileName}`],
				createdAt: new Date().toISOString(),
				errorMessage: null,
				experienceId,
				fileName: restorePoint.fileName,
				guardLimit: null,
				mode: "rollback",
				moduleId,
				optimizedPrompt: prompt,
				rawPrompt: prompt,
				restorePointId: restorePoint.id,
				retryCount: 0,
				sessionId: null,
				status: "success",
				validation: {
					ok: true,
					steps: [
						{
							command: "rollback",
							ok: true,
							output: `Restored ${restorePoint.fileName} from ${restorePoint.createdAt}.`,
						},
					],
				},
			});

			return {
				builderMessage: `${restorePoint.fileName} restored.`,
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			};
		} catch (error) {
			return fail(400, {
				builderError: error instanceof Error ? error.message : "Rollback failed.",
				prompt,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}
	},
	saveModuleSource: async ({ request }) => {
		const formData = await request.formData();
		const experienceId = String(formData.get("experienceId") ?? "").trim();
		const moduleId = String(formData.get("moduleId") ?? "").trim();
		const content = String(formData.get("content") ?? "");
		const baseRevision = String(formData.get("baseRevision") ?? "").trim();

		if (!experienceId || !isExperienceBuilderModuleId(moduleId) || !baseRevision) {
			return fail(400, {
				moduleSourceDraft: content,
				moduleSourceError: "Experience, module, and revision are required.",
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}

		try {
			const saved = await writeExperienceBuilderModuleSource({
				experienceId,
				moduleId,
				content,
				baseRevision,
			});

			return {
				moduleSourceDraft: saved.content,
				moduleSourceMessage: `${saved.fileName} saved.`,
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			};
		} catch (error) {
			return fail(error instanceof ExperienceSourceConflictError ? 409 : 500, {
				moduleSourceDraft: content,
				moduleSourceError:
					error instanceof Error ? error.message : "Module source could not be saved.",
				selectedExperienceId: experienceId,
				selectedModuleId: moduleId,
			});
		}
	},
};

export const load: PageServerLoad = async ({ parent }) => {
	const data = await parent();
	const settings = await readOpencodeSettings();
	const selectedExperience =
		data.experiences.find((experience) => experience.id === data.selectedExperienceId) ?? null;
	const selectedModule =
		selectedExperience?.modules.find((module) => module.id === data.selectedModuleId) ?? null;
	const selectedModuleDefinition = selectedModule
		? getExperienceBuilderModuleDefinition(selectedModule.id)
		: null;
	const selectedModuleParameters =
		selectedExperience && selectedModule
			? listExperienceBuilderModuleParameters({
					experienceId: selectedExperience.id,
					moduleId: selectedModule.id,
				})
			: [];

	let selectedModuleSource = null;
	let selectedModuleSourceError: string | null = null;
	const selectedExperiencePreviewAvailable = selectedExperience?.previewAvailable ?? false;
	let selectedBuilderLastRun = null;
	let selectedBuilderRestorePoints: Awaited<ReturnType<typeof listBuilderRestorePoints>> = [];

	if (selectedExperience && selectedModule && isExperienceBuilderModuleId(selectedModule.id)) {
		try {
			selectedModuleSource = await readExperienceBuilderModuleSource({
				experienceId: selectedExperience.id,
				moduleId: selectedModule.id,
			});
			[selectedBuilderLastRun, selectedBuilderRestorePoints] = await Promise.all([
				readBuilderRunRecord({
					experienceId: selectedExperience.id,
					moduleId: selectedModule.id,
				}),
				listBuilderRestorePoints({
					experienceId: selectedExperience.id,
					moduleId: selectedModule.id,
				}),
			]);
			selectedBuilderLastRun = normalizeBuilderRunForDisplay(selectedBuilderLastRun);
		} catch (error) {
			selectedModuleSourceError =
				error instanceof Error ? error.message : "Module source could not be loaded.";
		}
	}

	return {
		selectedExperience,
		selectedExperiencePreviewAvailable,
		selectedBuilderLastRun,
		selectedBuilderRestorePoints,
		selectedBuilderSettings: settings.builder,
		selectedModule,
		selectedModuleDefinition,
		selectedModuleParameters,
		selectedModuleSource,
		selectedModuleSourceError,
	};
};
