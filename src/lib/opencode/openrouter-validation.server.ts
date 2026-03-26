import { createHash } from "node:crypto";

import {
  OPENROUTER_KEY_INFO_URL,
  OPENROUTER_VALIDATION_TTL_MS,
} from "./openrouter-config.server";

export interface OpenRouterKeyInfo {
  includeByokInLimit?: boolean;
  isFreeTier?: boolean;
  label?: string;
  limit?: number | null;
  limitRemaining?: number | null;
  usage?: number;
}

export interface OpenRouterValidationResult {
  checkedAt: string;
  keyInfo?: OpenRouterKeyInfo;
  message: string;
  state: "invalid" | "unreachable" | "valid";
}

interface OpenRouterValidationCacheEntry {
  keyHash: string;
  result: OpenRouterValidationResult;
  storedAt: number;
}

declare global {
  var __experienceBenchOpenRouterValidation:
    | OpenRouterValidationCacheEntry
    | undefined;
}

function hashApiKey(apiKey: string): string {
  return createHash("sha256").update(apiKey).digest("hex");
}

function normalizeMessage(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function parseKeyInfo(value: unknown): OpenRouterKeyInfo | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const candidate = value as Record<string, unknown>;

  return {
    includeByokInLimit:
      typeof candidate.include_byok_in_limit === "boolean"
        ? candidate.include_byok_in_limit
        : undefined,
    isFreeTier:
      typeof candidate.is_free_tier === "boolean"
        ? candidate.is_free_tier
        : undefined,
    label: typeof candidate.label === "string" ? candidate.label : undefined,
    limit: typeof candidate.limit === "number" ? candidate.limit : null,
    limitRemaining:
      typeof candidate.limit_remaining === "number"
        ? candidate.limit_remaining
        : null,
    usage: typeof candidate.usage === "number" ? candidate.usage : undefined,
  };
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: { message?: string } };
    return normalizeMessage(
      data?.error?.message,
      `OpenRouter validation failed with status ${response.status}.`,
    );
  } catch {
    return `OpenRouter validation failed with status ${response.status}.`;
  }
}

export async function validateOpenRouterApiKey(
  apiKey: string,
): Promise<OpenRouterValidationResult> {
  const trimmedApiKey = apiKey.trim();
  const keyHash = hashApiKey(trimmedApiKey);
  const cached = globalThis.__experienceBenchOpenRouterValidation;

  if (
    cached &&
    cached.keyHash === keyHash &&
    Date.now() - cached.storedAt < OPENROUTER_VALIDATION_TTL_MS
  ) {
    // Validation is used on page load and before prompts. Cache the result for
    // a short period so the UI stays responsive without skipping re-checks.
    return cached.result;
  }

  try {
    const response = await fetch(OPENROUTER_KEY_INFO_URL, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${trimmedApiKey}`,
      },
    });
    const checkedAt = new Date().toISOString();

    if (!response.ok) {
      const invalidResult: OpenRouterValidationResult = {
        checkedAt,
        message: await parseErrorMessage(response),
        state: "invalid",
      };

      globalThis.__experienceBenchOpenRouterValidation = {
        keyHash,
        result: invalidResult,
        storedAt: Date.now(),
      };

      return invalidResult;
    }

    const payload = (await response.json()) as { data?: unknown };
    const validResult: OpenRouterValidationResult = {
      checkedAt,
      keyInfo: parseKeyInfo(payload.data),
      message: "OpenRouter API key is valid.",
      state: "valid",
    };

    globalThis.__experienceBenchOpenRouterValidation = {
      keyHash,
      result: validResult,
      storedAt: Date.now(),
    };

    return validResult;
  } catch (error) {
    const unreachableResult: OpenRouterValidationResult = {
      checkedAt: new Date().toISOString(),
      message:
        error instanceof Error
          ? error.message
          : "OpenRouter validation request failed.",
      state: "unreachable",
    };

    globalThis.__experienceBenchOpenRouterValidation = {
      keyHash,
      result: unreachableResult,
      storedAt: Date.now(),
    };

    return unreachableResult;
  }
}
