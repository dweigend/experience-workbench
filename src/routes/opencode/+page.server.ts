// Owns the `/opencode` workspace load and settings actions. Keep page actions
// thin by delegating runtime state, provider auth, and settings persistence to
// the dedicated `src/lib/opencode/*.server.ts` modules.

import { fail } from "@sveltejs/kit";

import { listExperienceWorkspaceOptions } from "$lib/experiences/discovery.server";
import { getLocalOpencodeStatus } from "$lib/opencode/local-instance.server";
import { syncOpencodeRuntimeSettings } from "$lib/opencode/opencode-runtime-settings.server";
import {
  parseBuilderSettingsFormData,
  parseMcpSettingsFormData,
  parseModelSettingsFormData,
  parsePluginSettingsFormData,
} from "$lib/opencode/opencode-settings-form.server";
import {
  readOpencodeSettings,
  writeOpencodeSettings,
} from "$lib/opencode/opencode-settings-store.server";
import {
  getOpenRouterStatus,
  saveOpenRouterApiKey,
} from "$lib/opencode/openrouter-auth.server";
import { isOpenRouterCredentialError } from "$lib/opencode/openrouter-errors.server";
import {
  getOpencodeSettingsDashboardData,
  isCuratedOpenRouterModelId,
} from "$lib/opencode/settings-dashboard.server";
import { runOpenRouterTestPrompt } from "$lib/opencode/test-openrouter-prompt.server";
import type { Actions } from "./$types";

/** Loads the dashboard data needed by the OpenCode workspace tabs. */
async function loadOpencodePageData() {
  const [experiences, opencodeStatus, openrouterStatus, settings] =
    await Promise.all([
      listExperienceWorkspaceOptions(),
      getLocalOpencodeStatus(),
      getOpenRouterStatus(),
      readOpencodeSettings(),
    ]);
  const dashboard = await getOpencodeSettingsDashboardData({ settings });

  return {
    dashboard,
    experiences: experiences.map((experience) => ({
      id: experience.id,
      name: experience.name,
    })),
    opencodeStatus,
    openrouterStatus,
    selectedModelId: settings.model.modelId,
  };
}

/** Persists settings and returns a user-facing runtime sync message. */
async function persistSettingsWithRuntimeSync(
  settings: Awaited<ReturnType<typeof readOpencodeSettings>>,
) {
  const savedSettings = await writeOpencodeSettings(settings);

  return {
    savedSettings,
    syncMessage: await syncRuntimeSettingsMessage(savedSettings),
  };
}

/** Tries to apply the latest stored settings to the running local runtime. */
async function syncRuntimeSettingsMessage(
  settings: Awaited<ReturnType<typeof readOpencodeSettings>>,
) {
  try {
    await syncOpencodeRuntimeSettings(settings);
    return "Runtime synced.";
  } catch (error) {
    return error instanceof Error
      ? `Saved locally. Runtime sync failed: ${error.message}`
      : "Saved locally. Runtime sync failed.";
  }
}

export async function load() {
  return loadOpencodePageData();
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
      const settings = await readOpencodeSettings();
      const syncMessage = await syncRuntimeSettingsMessage(settings);

      return {
        activeTab: "overview",
        credentialMessage:
          status.limitRemaining != null
            ? `OpenRouter connected. Remaining credits: ${status.limitRemaining}. ${syncMessage}`
            : `OpenRouter connected. ${syncMessage}`,
      };
    } catch (error) {
      return fail(400, {
        activeTab: "overview",
        credentialError: isOpenRouterCredentialError(error)
          ? error.message
          : error instanceof Error
            ? error.message
            : "The OpenRouter API key could not be stored.",
      });
    }
  },
  saveBuilderSettings: async ({ request }) => {
    const formData = await request.formData();
    const currentSettings = await readOpencodeSettings();
    const submittedModelId = String(formData.get("modelId") ?? "").trim();

    try {
      if (!isCuratedOpenRouterModelId(submittedModelId)) {
        throw new Error("Please select one of the curated models.");
      }

      const builderSettings = parseBuilderSettingsFormData(
        formData,
        currentSettings.builder,
      );
      const { savedSettings, syncMessage } =
        await persistSettingsWithRuntimeSync({
          ...currentSettings,
          builder: builderSettings,
          model: {
            ...currentSettings.model,
            modelId: submittedModelId,
          },
        });

      return {
        activeTab: "builder",
        builderDraft: savedSettings.builder,
        builderMessage: `Builder settings saved. ${syncMessage}`,
        selectedModelId: savedSettings.model.modelId,
      };
    } catch (error) {
      return fail(400, {
        activeTab: "builder",
        builderDraft: currentSettings.builder,
        builderError:
          error instanceof Error
            ? error.message
            : "Builder settings are invalid.",
        selectedModelId: submittedModelId || currentSettings.model.modelId,
      });
    }
  },
  saveModelSettings: async ({ request }) => {
    const formData = await request.formData();
    const currentSettings = await readOpencodeSettings();

    try {
      const modelSettings = parseModelSettingsFormData(
        formData,
        currentSettings.model,
      );
      const { savedSettings, syncMessage } =
        await persistSettingsWithRuntimeSync({
          ...currentSettings,
          model: modelSettings,
        });

      return {
        activeTab: "models",
        modelDraft: savedSettings.model,
        modelMessage: `Model settings saved. ${syncMessage}`,
        selectedModelId: savedSettings.model.modelId,
      };
    } catch (error) {
      const fallbackModelId = String(formData.get("modelId") ?? "").trim();

      return fail(400, {
        activeTab: "models",
        modelDraft: {
          ...currentSettings.model,
          modelId: fallbackModelId || currentSettings.model.modelId,
        },
        modelError:
          error instanceof Error
            ? error.message
            : "Model settings are invalid.",
        selectedModelId: fallbackModelId || currentSettings.model.modelId,
      });
    }
  },
  saveMcpSettings: async ({ request }) => {
    const formData = await request.formData();
    const currentSettings = await readOpencodeSettings();

    try {
      const mcpSettings = parseMcpSettingsFormData(
        formData,
        currentSettings.mcp,
      );
      const { savedSettings, syncMessage } =
        await persistSettingsWithRuntimeSync({
          ...currentSettings,
          mcp: mcpSettings,
        });

      return {
        activeTab: "integrations",
        mcpDraft: savedSettings.mcp,
        mcpMessage: `MCP settings saved. ${syncMessage}`,
      };
    } catch (error) {
      return fail(400, {
        activeTab: "integrations",
        mcpError:
          error instanceof Error ? error.message : "MCP settings are invalid.",
      });
    }
  },
  savePluginSettings: async ({ request }) => {
    const formData = await request.formData();
    const currentSettings = await readOpencodeSettings();

    try {
      const plugins = parsePluginSettingsFormData(
        formData,
        currentSettings.plugins,
      );
      const savedSettings = await writeOpencodeSettings({
        ...currentSettings,
        plugins,
      });

      return {
        activeTab: "integrations",
        pluginDraft: savedSettings.plugins,
        pluginMessage: "Plugin settings saved locally.",
      };
    } catch (error) {
      return fail(400, {
        activeTab: "integrations",
        pluginError:
          error instanceof Error
            ? error.message
            : "Plugin settings are invalid.",
      });
    }
  },
  testOpenRouter: async ({ request }) => {
    const formData = await request.formData();
    const testPrompt = String(formData.get("testPrompt") ?? "").trim();
    const settings = await readOpencodeSettings();
    const submittedModelId = String(formData.get("modelId") ?? "").trim();
    const modelId = isCuratedOpenRouterModelId(submittedModelId)
      ? submittedModelId
      : settings.model.modelId;

    if (!testPrompt) {
      return fail(400, {
        activeTab: "overview",
        selectedModelId: modelId,
        testPrompt,
        testResponseError: "Please enter a test prompt.",
      });
    }

    try {
      const result = await runOpenRouterTestPrompt(testPrompt, modelId);

      return {
        activeTab: "overview",
        selectedModelId: modelId,
        testPrompt,
        testResponseCost: result.cost,
        testResponse: result.answer,
        testResponseModel: result.modelID,
      };
    } catch (error) {
      return fail(isOpenRouterCredentialError(error) ? 400 : 500, {
        activeTab: "overview",
        selectedModelId: modelId,
        testPrompt,
        testResponseError:
          error instanceof Error ? error.message : "OpenRouter test failed.",
      });
    }
  },
};
