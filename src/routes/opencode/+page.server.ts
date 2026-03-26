import { fail } from "@sveltejs/kit";

import { editExperienceFileWithOpencode } from "$lib/opencode/edit-experience-file-with-opencode.server";
import { listExperienceWorkspaceOptions } from "$lib/experiences/discovery.server";
import { getLocalOpencodeStatus } from "$lib/opencode/local-instance.server";
import {
  getOpenRouterStatus,
  saveOpenRouterApiKey,
} from "$lib/opencode/openrouter-auth.server";
import { isOpenRouterCredentialError } from "$lib/opencode/openrouter-errors.server";
import { runOpenRouterTestPrompt } from "$lib/opencode/test-openrouter-prompt.server";
import type { Actions } from "./$types";

export async function load({ url }) {
  const experiences = await listExperienceWorkspaceOptions();
  const opencodeStatus = await getLocalOpencodeStatus();
  const openrouterStatus = await getOpenRouterStatus();
  const selectedExperienceId =
    url.searchParams.get("experience") ?? experiences[0]?.id ?? "";
  const selectedExperience =
    experiences.find((experience) => experience.id === selectedExperienceId) ??
    experiences[0];
  const selectedFileName =
    url.searchParams.get("file") ?? selectedExperience?.files[0] ?? "";

  return {
    experiences,
    opencodeStatus,
    openrouterStatus,
    selectedExperienceId: selectedExperience?.id ?? "",
    selectedFileName,
  };
}

export const actions: Actions = {
  saveOpenRouterApiKey: async ({ request }) => {
    const formData = await request.formData();
    const apiKey = String(formData.get("openrouterApiKey") ?? "").trim();

    if (!apiKey) {
      return fail(400, {
        credentialError: "Please enter an OpenRouter API key.",
      });
    }

    try {
      const status = await saveOpenRouterApiKey(apiKey);

      return {
        credentialMessage:
          status.limitRemaining != null
            ? `OpenRouter connected. Remaining credits: ${status.limitRemaining}.`
            : "OpenRouter connected.",
      };
    } catch (error) {
      return fail(400, {
        credentialError: isOpenRouterCredentialError(error)
          ? error.message
          : error instanceof Error
            ? error.message
            : "The OpenRouter API key could not be stored.",
      });
    }
  },
  testOpenRouter: async ({ request }) => {
    const formData = await request.formData();
    const testPrompt = String(formData.get("testPrompt") ?? "").trim();

    if (!testPrompt) {
      return fail(400, {
        testPrompt,
        testResponseError: "Please enter a test prompt.",
      });
    }

    try {
      const result = await runOpenRouterTestPrompt(testPrompt);

      return {
        testPrompt,
        testResponse: result.answer,
        testResponseModel: result.modelID,
      };
    } catch (error) {
      return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
        testPrompt,
        testResponseError:
          error instanceof Error ? error.message : "OpenRouter test failed.",
      });
    }
  },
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
      return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
        selectedExperienceId: experienceId,
        selectedFileName: fileName,
        prompt,
        error:
          error instanceof Error ? error.message : "OpenCode request failed.",
      });
    }
  },
};
