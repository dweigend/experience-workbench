import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";

import {
  OPENROUTER_SECRET_PATH,
  OPENCODE_LOCAL_DATA_DIR,
} from "./openrouter-config.server";
import { OpenRouterCredentialError } from "./openrouter-errors.server";

interface StoredOpenRouterCredential {
  apiKey: string;
  updatedAt: string;
}

export interface OpenRouterCredentialRecord {
  updatedAt: string;
}

function isStoredOpenRouterCredential(
  value: unknown,
): value is StoredOpenRouterCredential {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<StoredOpenRouterCredential>;

  return (
    typeof candidate.apiKey === "string" &&
    candidate.apiKey.length > 0 &&
    typeof candidate.updatedAt === "string" &&
    candidate.updatedAt.length > 0
  );
}

function normalizeApiKey(value: string): string {
  return value.trim();
}

async function ensureSecretDirectory() {
  // Keep local credentials outside the repo and lock permissions down to the
  // current user because this file stores raw provider secrets.
  await mkdir(OPENCODE_LOCAL_DATA_DIR, {
    recursive: true,
    mode: 0o700,
  });

  await chmod(OPENCODE_LOCAL_DATA_DIR, 0o700);
}

export async function readOpenRouterCredentialSecret(): Promise<{
  apiKey: string;
  record: OpenRouterCredentialRecord;
} | null> {
  try {
    const content = await readFile(OPENROUTER_SECRET_PATH, "utf8");
    const parsed = JSON.parse(content) as unknown;

    if (!isStoredOpenRouterCredential(parsed)) {
      throw new OpenRouterCredentialError(
        "storage",
        "The stored OpenRouter credential file is invalid.",
      );
    }

    return {
      apiKey: normalizeApiKey(parsed.apiKey),
      record: {
        updatedAt: parsed.updatedAt,
      },
    };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return null;
    }

    if (error instanceof OpenRouterCredentialError) {
      throw error;
    }

    throw new OpenRouterCredentialError(
      "storage",
      error instanceof Error ? error.message : undefined,
    );
  }
}

export async function writeOpenRouterCredentialSecret(
  apiKey: string,
): Promise<OpenRouterCredentialRecord> {
  const normalizedApiKey = normalizeApiKey(apiKey);

  if (!normalizedApiKey) {
    throw new OpenRouterCredentialError("missing");
  }

  const record = {
    apiKey: normalizedApiKey,
    updatedAt: new Date().toISOString(),
  } satisfies StoredOpenRouterCredential;

  try {
    // Persist only after validation succeeds elsewhere so this file remains the
    // source of truth for a known-good OpenRouter key.
    await ensureSecretDirectory();
    await writeFile(
      OPENROUTER_SECRET_PATH,
      `${JSON.stringify(record, null, 2)}\n`,
      {
        encoding: "utf8",
        mode: 0o600,
      },
    );
    await chmod(OPENROUTER_SECRET_PATH, 0o600);
  } catch (error) {
    throw new OpenRouterCredentialError(
      "storage",
      error instanceof Error ? error.message : undefined,
    );
  }

  return {
    updatedAt: record.updatedAt,
  };
}
