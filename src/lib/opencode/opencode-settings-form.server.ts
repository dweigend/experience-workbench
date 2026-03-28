import type {
  BuilderValidationMode,
  OpencodeBuilderSettings,
  OpencodeMcpSettings,
  OpencodeModelSettings,
  OpencodePluginSettings,
  OpencodeResponseFormat,
} from "./opencode-settings-store.server";
import { isCuratedOpenRouterModelId } from "./openrouter-models.server";

function readString(formData: FormData, key: string, fallback = ""): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : fallback;
}

function readBoolean(
  formData: FormData,
  key: string,
  fallback = false,
): boolean {
  const value = readString(formData, key, fallback ? "true" : "false");
  return value === "true" || value === "1" || value === "on";
}

function readNullableNumber(
  formData: FormData,
  key: string,
  fallback: number | null,
): number | null {
  const rawValue = readString(
    formData,
    key,
    fallback == null ? "" : `${fallback}`,
  );

  if (!rawValue) {
    return null;
  }

  const parsed = Number(rawValue);

  if (!Number.isFinite(parsed)) {
    throw new Error(`"${key}" must be a valid number.`);
  }

  return parsed;
}

function readResponseFormat(
  formData: FormData,
  key: string,
  fallback: OpencodeResponseFormat,
): OpencodeResponseFormat {
  const value = readString(formData, key, fallback);

  if (value === "json_object" || value === "json_schema" || value === "text") {
    return value;
  }

  throw new Error("Response format is invalid.");
}

function readValidationMode(
  formData: FormData,
  key: string,
  fallback: BuilderValidationMode,
): BuilderValidationMode {
  const value = readString(formData, key, fallback);

  if (value === "check" || value === "check_and_build") {
    return value;
  }

  throw new Error("Validation mode is invalid.");
}

function assertJsonObject(value: string, errorMessage: string) {
  if (!value.trim()) {
    return;
  }

  const parsed = JSON.parse(value) as unknown;

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(errorMessage);
  }
}

export function parseModelSettingsFormData(
  formData: FormData,
  fallback: OpencodeModelSettings,
): OpencodeModelSettings {
  const modelId = readString(formData, "modelId", fallback.modelId);

  if (!isCuratedOpenRouterModelId(modelId)) {
    throw new Error("Please select one of the curated OpenRouter models.");
  }

  const responseFormat = readResponseFormat(
    formData,
    "responseFormat",
    fallback.responseFormat,
  );
  const jsonSchema = readString(formData, "jsonSchema", fallback.jsonSchema);

  if (responseFormat === "json_schema") {
    assertJsonObject(jsonSchema, "JSON schema must be a valid JSON object.");
  }

  return {
    frequencyPenalty: readNullableNumber(
      formData,
      "frequencyPenalty",
      fallback.frequencyPenalty,
    ),
    jsonSchema,
    maxTokens: readNullableNumber(formData, "maxTokens", fallback.maxTokens),
    modelId,
    presencePenalty: readNullableNumber(
      formData,
      "presencePenalty",
      fallback.presencePenalty,
    ),
    reasoningEnabled: readBoolean(
      formData,
      "reasoningEnabled",
      fallback.reasoningEnabled,
    ),
    reasoningMaxTokens: readNullableNumber(
      formData,
      "reasoningMaxTokens",
      fallback.reasoningMaxTokens,
    ),
    repetitionPenalty: readNullableNumber(
      formData,
      "repetitionPenalty",
      fallback.repetitionPenalty,
    ),
    requireParameters: readBoolean(
      formData,
      "requireParameters",
      fallback.requireParameters,
    ),
    responseFormat,
    seed: readNullableNumber(formData, "seed", fallback.seed),
    temperature: readNullableNumber(
      formData,
      "temperature",
      fallback.temperature,
    ),
    toolsEnabled: readBoolean(formData, "toolsEnabled", fallback.toolsEnabled),
    topK: readNullableNumber(formData, "topK", fallback.topK),
    topP: readNullableNumber(formData, "topP", fallback.topP),
  };
}

export function parseMcpSettingsFormData(
  formData: FormData,
  fallback: OpencodeMcpSettings,
): OpencodeMcpSettings {
  const serverName = readString(formData, "serverName", fallback.serverName);
  const command = readString(formData, "command", fallback.command);
  const enabled = readBoolean(formData, "enabled", fallback.enabled);
  const environmentJson = readString(
    formData,
    "environmentJson",
    fallback.environmentJson,
  );

  if (!serverName) {
    throw new Error("MCP server name is required.");
  }

  if (enabled && !command) {
    throw new Error("A local MCP command is required when MCP is enabled.");
  }

  assertJsonObject(environmentJson, "MCP environment must be a JSON object.");

  return {
    autoConnect: readBoolean(formData, "autoConnect", fallback.autoConnect),
    command,
    enabled,
    environmentJson,
    serverName,
    timeoutMs: Math.max(
      500,
      readNullableNumber(formData, "timeoutMs", fallback.timeoutMs) ??
        fallback.timeoutMs,
    ),
  };
}

export function parsePluginSettingsFormData(
  formData: FormData,
  fallback: OpencodePluginSettings,
): OpencodePluginSettings {
  return {
    costGuards: readBoolean(formData, "costGuards", fallback.costGuards),
    preset: readString(formData, "preset", fallback.preset),
    reasoning: readBoolean(formData, "reasoning", fallback.reasoning),
    structuredOutput: readBoolean(
      formData,
      "structuredOutput",
      fallback.structuredOutput,
    ),
    toolCalls: readBoolean(formData, "toolCalls", fallback.toolCalls),
  };
}

export function parseBuilderSettingsFormData(
  formData: FormData,
  fallback: OpencodeBuilderSettings,
): OpencodeBuilderSettings {
  const extraReferenceFiles = readString(formData, "extraReferenceFiles", "")
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);

  for (const fileName of extraReferenceFiles) {
    if (!/^[a-z0-9._-]+$/i.test(fileName)) {
      throw new Error("Reference files must be top-level file names only.");
    }
  }

  return {
    autoCheckpoint: readBoolean(
      formData,
      "autoCheckpoint",
      fallback.autoCheckpoint,
    ),
    extraReferenceFiles,
    validationMode: readValidationMode(
      formData,
      "validationMode",
      fallback.validationMode,
    ),
  };
}
