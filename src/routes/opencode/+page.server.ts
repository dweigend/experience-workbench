import { fail } from "@sveltejs/kit";

import { editExperienceFileWithOpencode } from "$lib/opencode/edit-experience-file-with-opencode.server";
import { listExperienceWorkspaceOptions } from "$lib/experiences/discovery.server";
import type { Actions } from "./$types";

export async function load({ url }) {
  const experiences = await listExperienceWorkspaceOptions();
  const selectedExperienceId =
    url.searchParams.get("experience") ?? experiences[0]?.id ?? "";
  const selectedExperience =
    experiences.find((experience) => experience.id === selectedExperienceId) ??
    experiences[0];
  const selectedFileName =
    url.searchParams.get("file") ?? selectedExperience?.files[0] ?? "";

  return {
    experiences,
    selectedExperienceId: selectedExperience?.id ?? "",
    selectedFileName,
  };
}

export const actions: Actions = {
  editFile: async ({ request }) => {
    const formData = await request.formData();
    const experienceId = String(formData.get("experienceId") ?? "").trim();
    const fileName = String(formData.get("fileName") ?? "").trim();
    const prompt = String(formData.get("prompt") ?? "").trim();

    if (!experienceId || !fileName || !prompt) {
      return fail(400, {
        selectedExperienceId: experienceId,
        selectedFileName: fileName,
        prompt,
        error: "Experience, Datei und Prompt sind erforderlich.",
      });
    }

    try {
      const result = await editExperienceFileWithOpencode({
        experienceId,
        fileName,
        prompt,
      });

      return {
        selectedExperienceId: experienceId,
        selectedFileName: fileName,
        prompt,
        answer: result.answer,
        changedFiles: result.changedFiles,
      };
    } catch (error) {
      return fail(500, {
        selectedExperienceId: experienceId,
        selectedFileName: fileName,
        prompt,
        error:
          error instanceof Error ? error.message : "OpenCode request failed.",
      });
    }
  },
};
