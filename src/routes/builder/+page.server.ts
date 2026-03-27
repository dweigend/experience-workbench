import { fail } from "@sveltejs/kit";

import {
  getExperienceBuilderModuleDefinition,
  type ExperienceBuilderModuleId,
} from "$lib/experiences/builder";
import { addExperienceBuilderModule } from "$lib/experiences/builder.server";
import { createExperienceScaffold } from "$lib/experiences/scaffold.server";
import { draftExperienceWithOpencode } from "$lib/opencode/draft-experience-with-opencode.server";
import { editExperienceModuleWithOpencode } from "$lib/opencode/edit-experience-module-with-opencode.server";
import { isOpenRouterCredentialError } from "$lib/opencode/openrouter-errors.server";
import type { Actions } from "./$types";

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
        moduleError:
          error instanceof Error
            ? error.message
            : "Modul konnte nicht angelegt werden.",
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
        error:
          error instanceof Error ? error.message : "OpenCode request failed.",
        prompt,
        selectedExperienceId: experienceId,
        selectedModuleId: moduleId,
      });
    }
  },
};
