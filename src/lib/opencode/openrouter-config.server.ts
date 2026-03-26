import { join } from "node:path";

export const OPENROUTER_PROVIDER_ID = "openrouter";
export const OPENROUTER_KEY_INFO_URL = "https://openrouter.ai/api/v1/key";
export const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models";
export const OPENCODE_LOCAL_DATA_DIR = join(process.cwd(), ".local", "opencode");
export const OPENROUTER_SECRET_PATH = join(OPENCODE_LOCAL_DATA_DIR, "openrouter-auth.json");
export const OPENCODE_SETTINGS_PATH = join(OPENCODE_LOCAL_DATA_DIR, "settings.json");
export const OPENCODE_USAGE_HISTORY_PATH = join(OPENCODE_LOCAL_DATA_DIR, "usage-history.json");
export const OPENROUTER_VALIDATION_TTL_MS = 60_000;
export const OPENROUTER_MODELS_TTL_MS = 5 * 60_000;
