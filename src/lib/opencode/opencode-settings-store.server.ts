// Persists local OpenCode settings under `.local/opencode/` and normalizes
// partially valid data back to a safe internal shape. Keep storage concerns
// here so routes and runtime sync logic can work with one typed settings model.

import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";

import {
  OPENCODE_LOCAL_DATA_DIR,
  OPENCODE_SETTINGS_PATH,
} from "./openrouter-config.server";

export type OpencodeResponseFormat = "json_object" | "json_schema" | "text";

export interface OpencodeModelSettings {
  frequencyPenalty: number | null;
  jsonSchema: string;
  maxTokens: number | null;
  modelId: string;
  presencePenalty: number | null;
  reasoningEnabled: boolean;
  reasoningMaxTokens: number | null;
  repetitionPenalty: number | null;
  requireParameters: boolean;
  responseFormat: OpencodeResponseFormat;
  seed: number | null;
  temperature: number | null;
  toolsEnabled: boolean;
  topK: number | null;
  topP: number | null;
}

export interface OpencodeMcpSettings {
  autoConnect: boolean;
  command: string;
  enabled: boolean;
  environmentJson: string;
  serverName: string;
  timeoutMs: number;
}

export interface OpencodePluginSettings {
  costGuards: boolean;
  preset: string;
  reasoning: boolean;
  structuredOutput: boolean;
  toolCalls: boolean;
}

export type BuilderValidationMode = "check" | "check_and_build";

export interface OpencodeBuilderSettings {
  autoCheckpoint: boolean;
  extraReferenceFiles: string[];
  validationMode: BuilderValidationMode;
}

export interface OpencodeSettings {
  builder: OpencodeBuilderSettings;
  mcp: OpencodeMcpSettings;
  model: OpencodeModelSettings;
  plugins: OpencodePluginSettings;
  updatedAt: string;
}

const DEFAULT_SETTINGS: Omit<OpencodeSettings, "updatedAt"> = {
  builder: {
    autoCheckpoint: true,
    extraReferenceFiles: [],
    validationMode: "check",
  },
  mcp: {
    autoConnect: false,
    command: "bunx @modelcontextprotocol/server-filesystem ./opencode",
    enabled: false,
    environmentJson: "{}",
    serverName: "local-filesystem",
    timeoutMs: 5_000,
  },
  model: {
    frequencyPenalty: null,
    jsonSchema: "",
    maxTokens: 1_600,
    modelId: "minimax/minimax-m2.7",
    presencePenalty: null,
    reasoningEnabled: false,
    reasoningMaxTokens: 1_024,
    repetitionPenalty: null,
    requireParameters: true,
    responseFormat: "text",
    seed: 7,
    temperature: 0.7,
    toolsEnabled: true,
    topK: 40,
    topP: 0.9,
  },
  plugins: {
    costGuards: false,
    preset: "structured-output, tool-calls",
    reasoning: false,
    structuredOutput: true,
    toolCalls: true,
  },
};

/** Accepts numbers or numeric strings and falls back when the value is invalid. */
function normalizeNumber(
  value: unknown,
  fallback: number | null,
): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!trimmed) {
      return null;
    }

    const parsed = Number(trimmed);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

/** Keeps persisted booleans stable even if local JSON is partially malformed. */
function normalizeBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function normalizeString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function normalizeResponseFormat(
  value: unknown,
  fallback: OpencodeResponseFormat,
): OpencodeResponseFormat {
  return value === "json_object" || value === "json_schema" || value === "text"
    ? value
    : fallback;
}

function normalizeValidationMode(
  value: unknown,
  fallback: BuilderValidationMode,
): BuilderValidationMode {
  return value === "check" || value === "check_and_build" ? value : fallback;
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Normalizes the builder-specific settings branch from arbitrary stored JSON. */
function normalizeBuilderSettings(value: unknown): OpencodeBuilderSettings {
  const candidate = value && typeof value === "object" ? value : {};

  return {
    autoCheckpoint: normalizeBoolean(
      (candidate as Record<string, unknown>).autoCheckpoint,
      DEFAULT_SETTINGS.builder.autoCheckpoint,
    ),
    extraReferenceFiles: normalizeStringArray(
      (candidate as Record<string, unknown>).extraReferenceFiles,
    ),
    validationMode: normalizeValidationMode(
      (candidate as Record<string, unknown>).validationMode,
      DEFAULT_SETTINGS.builder.validationMode,
    ),
  };
}

/** Normalizes model tuning fields while preserving curated defaults. */
function normalizeModelSettings(value: unknown): OpencodeModelSettings {
  const candidate = value && typeof value === "object" ? value : {};

  return {
    frequencyPenalty: normalizeNumber(
      (candidate as Record<string, unknown>).frequencyPenalty,
      DEFAULT_SETTINGS.model.frequencyPenalty,
    ),
    jsonSchema: normalizeString(
      (candidate as Record<string, unknown>).jsonSchema,
      DEFAULT_SETTINGS.model.jsonSchema,
    ),
    maxTokens: normalizeNumber(
      (candidate as Record<string, unknown>).maxTokens,
      DEFAULT_SETTINGS.model.maxTokens,
    ),
    modelId: normalizeString(
      (candidate as Record<string, unknown>).modelId,
      DEFAULT_SETTINGS.model.modelId,
    ),
    presencePenalty: normalizeNumber(
      (candidate as Record<string, unknown>).presencePenalty,
      DEFAULT_SETTINGS.model.presencePenalty,
    ),
    reasoningEnabled: normalizeBoolean(
      (candidate as Record<string, unknown>).reasoningEnabled,
      DEFAULT_SETTINGS.model.reasoningEnabled,
    ),
    reasoningMaxTokens: normalizeNumber(
      (candidate as Record<string, unknown>).reasoningMaxTokens,
      DEFAULT_SETTINGS.model.reasoningMaxTokens,
    ),
    repetitionPenalty: normalizeNumber(
      (candidate as Record<string, unknown>).repetitionPenalty,
      DEFAULT_SETTINGS.model.repetitionPenalty,
    ),
    requireParameters: normalizeBoolean(
      (candidate as Record<string, unknown>).requireParameters,
      DEFAULT_SETTINGS.model.requireParameters,
    ),
    responseFormat: normalizeResponseFormat(
      (candidate as Record<string, unknown>).responseFormat,
      DEFAULT_SETTINGS.model.responseFormat,
    ),
    seed: normalizeNumber(
      (candidate as Record<string, unknown>).seed,
      DEFAULT_SETTINGS.model.seed,
    ),
    temperature: normalizeNumber(
      (candidate as Record<string, unknown>).temperature,
      DEFAULT_SETTINGS.model.temperature,
    ),
    toolsEnabled: normalizeBoolean(
      (candidate as Record<string, unknown>).toolsEnabled,
      DEFAULT_SETTINGS.model.toolsEnabled,
    ),
    topK: normalizeNumber(
      (candidate as Record<string, unknown>).topK,
      DEFAULT_SETTINGS.model.topK,
    ),
    topP: normalizeNumber(
      (candidate as Record<string, unknown>).topP,
      DEFAULT_SETTINGS.model.topP,
    ),
  };
}

function normalizeMcpSettings(value: unknown): OpencodeMcpSettings {
  const candidate = value && typeof value === "object" ? value : {};

  return {
    autoConnect: normalizeBoolean(
      (candidate as Record<string, unknown>).autoConnect,
      DEFAULT_SETTINGS.mcp.autoConnect,
    ),
    command: normalizeString(
      (candidate as Record<string, unknown>).command,
      DEFAULT_SETTINGS.mcp.command,
    ),
    enabled: normalizeBoolean(
      (candidate as Record<string, unknown>).enabled,
      DEFAULT_SETTINGS.mcp.enabled,
    ),
    environmentJson: normalizeString(
      (candidate as Record<string, unknown>).environmentJson,
      DEFAULT_SETTINGS.mcp.environmentJson,
    ),
    serverName: normalizeString(
      (candidate as Record<string, unknown>).serverName,
      DEFAULT_SETTINGS.mcp.serverName,
    ),
    timeoutMs: Math.max(
      500,
      normalizeNumber(
        (candidate as Record<string, unknown>).timeoutMs,
        DEFAULT_SETTINGS.mcp.timeoutMs,
      ) ?? DEFAULT_SETTINGS.mcp.timeoutMs,
    ),
  };
}

function normalizePluginSettings(value: unknown): OpencodePluginSettings {
  const candidate = value && typeof value === "object" ? value : {};

  return {
    costGuards: normalizeBoolean(
      (candidate as Record<string, unknown>).costGuards,
      DEFAULT_SETTINGS.plugins.costGuards,
    ),
    preset: normalizeString(
      (candidate as Record<string, unknown>).preset,
      DEFAULT_SETTINGS.plugins.preset,
    ),
    reasoning: normalizeBoolean(
      (candidate as Record<string, unknown>).reasoning,
      DEFAULT_SETTINGS.plugins.reasoning,
    ),
    structuredOutput: normalizeBoolean(
      (candidate as Record<string, unknown>).structuredOutput,
      DEFAULT_SETTINGS.plugins.structuredOutput,
    ),
    toolCalls: normalizeBoolean(
      (candidate as Record<string, unknown>).toolCalls,
      DEFAULT_SETTINGS.plugins.toolCalls,
    ),
  };
}

function normalizeSettings(value: unknown): OpencodeSettings {
  const candidate = value && typeof value === "object" ? value : {};

  return {
    builder: normalizeBuilderSettings(
      (candidate as Record<string, unknown>).builder,
    ),
    mcp: normalizeMcpSettings((candidate as Record<string, unknown>).mcp),
    model: normalizeModelSettings((candidate as Record<string, unknown>).model),
    plugins: normalizePluginSettings(
      (candidate as Record<string, unknown>).plugins,
    ),
    updatedAt:
      normalizeString(
        (candidate as Record<string, unknown>).updatedAt,
        new Date(0).toISOString(),
      ) || new Date(0).toISOString(),
  };
}

async function ensureSettingsDirectory() {
  await mkdir(OPENCODE_LOCAL_DATA_DIR, {
    recursive: true,
    mode: 0o700,
  });

  await chmod(OPENCODE_LOCAL_DATA_DIR, 0o700);
}

function withTimestamp(
  settings: Omit<OpencodeSettings, "updatedAt"> | OpencodeSettings,
): OpencodeSettings {
  return {
    ...settings,
    updatedAt: new Date().toISOString(),
  };
}

export function getDefaultOpencodeSettings(): OpencodeSettings {
  return withTimestamp(DEFAULT_SETTINGS);
}

export async function readOpencodeSettings(): Promise<OpencodeSettings> {
  try {
    const content = await readFile(OPENCODE_SETTINGS_PATH, "utf8");
    return normalizeSettings(JSON.parse(content) as unknown);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return getDefaultOpencodeSettings();
    }

    return getDefaultOpencodeSettings();
  }
}

export async function writeOpencodeSettings(
  settings: Omit<OpencodeSettings, "updatedAt"> | OpencodeSettings,
): Promise<OpencodeSettings> {
  const normalized = normalizeSettings(settings);
  const record = withTimestamp({
    builder: normalized.builder,
    mcp: normalized.mcp,
    model: normalized.model,
    plugins: normalized.plugins,
  });

  await ensureSettingsDirectory();
  await writeFile(
    OPENCODE_SETTINGS_PATH,
    `${JSON.stringify(record, null, 2)}\n`,
    {
      encoding: "utf8",
      mode: 0o600,
    },
  );
  await chmod(OPENCODE_SETTINGS_PATH, 0o600);

  return record;
}

export async function updateOpencodeSettings(
  updater: (settings: OpencodeSettings) => OpencodeSettings,
): Promise<OpencodeSettings> {
  const current = await readOpencodeSettings();
  return writeOpencodeSettings(updater(current));
}
