import { fail, redirect } from "@sveltejs/kit";

import {
  type ExperienceBuilderModuleId,
  getExperienceBuilderModuleDefinition,
} from "$lib/experiences/builder";
import { addExperienceBuilderModule } from "$lib/experiences/builder.server";
import { getExperience } from "$lib/experiences/catalog";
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
  readBuilderRunRecord,
  writeBuilderRunRecord,
} from "$lib/opencode/builder-v1-runs.server";
import { draftExperienceWithOpencode } from "$lib/opencode/draft-experience-with-opencode.server";
import { editExperienceModuleWithOpencode } from "$lib/opencode/edit-experience-module-with-opencode.server";
import { readOpencodeSettings } from "$lib/opencode/opencode-settings-store.server";
import { isOpenRouterCredentialError } from "$lib/opencode/openrouter-errors.server";
import type { Actions, PageServerLoad } from "./$types";

function isExperienceBuilderModuleId(
  value: string,
): value is ExperienceBuilderModuleId {
  try {
    getExperienceBuilderModuleDefinition(value as ExperienceBuilderModuleId);
    return true;
  } catch {
    return false;
  }
}

function buildBuilderHref(experienceId: string, moduleId: string): string {
  const searchParams = new URLSearchParams({
    experience: experienceId,
    module: moduleId,
  });

  return `/builder?${searchParams.toString()}`;
}

export const actions: Actions = {
  createExperience: async ({ request }) => {
    const formData = await request.formData();
    const title =
      String(formData.get("title") ?? "").trim() || "Untitled Experience";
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

    throw redirect(303, buildBuilderHref(created.id, "manifest"));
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
      await addExperienceBuilderModule({
        experienceId,
        moduleId,
      });
    } catch (error) {
      return fail(400, {
        moduleError:
          error instanceof Error
            ? error.message
            : "Modul konnte nicht angelegt werden.",
        selectedExperienceId: experienceId,
        selectedModuleId: moduleId,
      });
    }

    throw redirect(303, buildBuilderHref(experienceId, moduleId));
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
        error:
          error instanceof Error ? error.message : "OpenCode request failed.",
        prompt,
        selectedExperienceId: experienceId,
        selectedModuleId: moduleId,
      });
    }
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
        builderError:
          error instanceof Error ? error.message : "Prompt improvement failed.",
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
      await runBuilderEdit({
        experienceId,
        moduleId,
        prompt,
      });
    } catch (error) {
      return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
        builderError:
          error instanceof Error ? error.message : "Builder run failed.",
        prompt,
        selectedExperienceId: experienceId,
        selectedModuleId: moduleId,
      });
    }

    throw redirect(303, buildBuilderHref(experienceId, moduleId));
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
      await runBuilderFix({
        experienceId,
        moduleId,
      });
    } catch (error) {
      return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
        builderError:
          error instanceof Error ? error.message : "Fix run failed.",
        prompt,
        selectedExperienceId: experienceId,
        selectedModuleId: moduleId,
      });
    }

    throw redirect(303, buildBuilderHref(experienceId, moduleId));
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

    let restorePoint;

    try {
      restorePoint = await restoreLatestBuilderRestorePoint({
        experienceId,
        moduleId,
      });

      await writeBuilderRunRecord({
        answer: `Restored ${restorePoint.fileName} from restore point ${restorePoint.createdAt}.`,
        changedFiles: [
          `src/lib/experiences/${experienceId}/${restorePoint.fileName}`,
        ],
        createdAt: new Date().toISOString(),
        errorMessage: null,
        experienceId,
        fileName: restorePoint.fileName,
        mode: "rollback",
        moduleId,
        optimizedPrompt: prompt,
        rawPrompt: prompt,
        restorePointId: restorePoint.id,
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
    } catch (error) {
      return fail(400, {
        builderError:
          error instanceof Error ? error.message : "Rollback failed.",
        prompt,
        selectedExperienceId: experienceId,
        selectedModuleId: moduleId,
      });
    }

    throw redirect(303, buildBuilderHref(experienceId, moduleId));
  },
  saveModuleSource: async ({ request }) => {
    const formData = await request.formData();
    const experienceId = String(formData.get("experienceId") ?? "").trim();
    const moduleId = String(formData.get("moduleId") ?? "").trim();
    const content = String(formData.get("content") ?? "");
    const baseRevision = String(formData.get("baseRevision") ?? "").trim();

    if (
      !experienceId ||
      !isExperienceBuilderModuleId(moduleId) ||
      !baseRevision
    ) {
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
          error instanceof Error
            ? error.message
            : "Module source could not be saved.",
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
    data.experiences.find(
      (experience) => experience.id === data.selectedExperienceId,
    ) ?? null;
  const selectedModule =
    selectedExperience?.modules.find(
      (module) => module.id === data.selectedModuleId,
    ) ?? null;

  let selectedModuleSource = null;
  let selectedModuleSourceError: string | null = null;
  let selectedExperiencePreviewAvailable = false;
  let selectedBuilderLastRun = null;
  let selectedBuilderRestorePoints: Awaited<
    ReturnType<typeof listBuilderRestorePoints>
  > = [];

  if (
    selectedExperience &&
    selectedModule &&
    isExperienceBuilderModuleId(selectedModule.id)
  ) {
    try {
      selectedModuleSource = await readExperienceBuilderModuleSource({
        experienceId: selectedExperience.id,
        moduleId: selectedModule.id,
      });
      [selectedBuilderLastRun, selectedBuilderRestorePoints] =
        await Promise.all([
          readBuilderRunRecord({
            experienceId: selectedExperience.id,
            moduleId: selectedModule.id,
          }),
          listBuilderRestorePoints({
            experienceId: selectedExperience.id,
            moduleId: selectedModule.id,
          }),
        ]);
    } catch (error) {
      selectedModuleSourceError =
        error instanceof Error
          ? error.message
          : "Module source could not be loaded.";
    }
  }

  if (selectedExperience) {
    try {
      getExperience(selectedExperience.id);
      selectedExperiencePreviewAvailable = true;
    } catch {
      selectedExperiencePreviewAvailable = false;
    }
  }

  return {
    selectedExperience,
    selectedExperiencePreviewAvailable,
    selectedBuilderLastRun,
    selectedBuilderRestorePoints,
    selectedBuilderSettings: settings.builder,
    selectedModule,
    selectedModuleSource,
    selectedModuleSourceError,
  };
};
