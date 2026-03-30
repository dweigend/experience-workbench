// Validates, stores, and reapplies the OpenRouter credential used by the local
// OpenCode runtime. Keep provider auth separate from prompt execution so auth
// failures remain easy to diagnose and reuse across routes.

import { getLocalOpencodeClient } from "./local-instance.server";
import { OPENROUTER_PROVIDER_ID } from "./openrouter-config.server";
import { isOpenRouterCredentialError, OpenRouterCredentialError } from "./openrouter-errors.server";
import {
	readOpenRouterCredentialSecret,
	writeOpenRouterCredentialSecret,
} from "./openrouter-secret-store.server";
import { validateOpenRouterApiKey } from "./openrouter-validation.server";

export interface OpenRouterStatus {
	checkedAt?: string;
	hasStoredKey: boolean;
	limitRemaining?: number | null;
	message: string;
	state: "invalid" | "missing" | "unreachable" | "valid";
	updatedAt?: string;
	usage?: number;
}

/** Converts validation results into the compact UI status shape. */
function mapValidationToStatus(
	validation: Awaited<ReturnType<typeof validateOpenRouterApiKey>>,
	updatedAt: string,
): OpenRouterStatus {
	return {
		checkedAt: validation.checkedAt,
		hasStoredKey: true,
		limitRemaining: validation.keyInfo?.limitRemaining,
		message: validation.message,
		state: validation.state,
		updatedAt,
		usage: validation.keyInfo?.usage,
	};
}

export async function getOpenRouterStatus(): Promise<OpenRouterStatus> {
	let storedCredential: Awaited<ReturnType<typeof readOpenRouterCredentialSecret>>;

	try {
		storedCredential = await readOpenRouterCredentialSecret();
	} catch (error) {
		return {
			hasStoredKey: false,
			message:
				isOpenRouterCredentialError(error) && error.message
					? error.message
					: "The OpenRouter credential store is unavailable.",
			state: "unreachable",
		};
	}

	if (!storedCredential) {
		return {
			hasStoredKey: false,
			message:
				"No OpenRouter API key is stored yet. Save one to enable the local OpenCode instance.",
			state: "missing",
		};
	}

	const validation = await validateOpenRouterApiKey(storedCredential.apiKey);
	return mapValidationToStatus(validation, storedCredential.record.updatedAt);
}

async function syncOpenRouterAuth(apiKey: string) {
	// OpenCode keeps provider credentials in its own runtime state, so every app
	// process must push the stored key into the local OpenCode instance.
	const client = await getLocalOpencodeClient();
	const result = await client.auth.set({
		body: {
			key: apiKey,
			type: "api",
		},
		path: {
			id: OPENROUTER_PROVIDER_ID,
		},
	});

	if (!result.data) {
		throw new OpenRouterCredentialError("sync");
	}
}

/** Validates and stores the API key before syncing it into the runtime. */
export async function saveOpenRouterApiKey(apiKey: string): Promise<OpenRouterStatus> {
	const trimmedApiKey = apiKey.trim();

	if (!trimmedApiKey) {
		throw new OpenRouterCredentialError("missing");
	}

	const validation = await validateOpenRouterApiKey(trimmedApiKey);

	if (validation.state === "invalid") {
		throw new OpenRouterCredentialError("invalid", validation.message);
	}

	if (validation.state === "unreachable") {
		throw new OpenRouterCredentialError("validation", validation.message);
	}

	const record = await writeOpenRouterCredentialSecret(trimmedApiKey);
	await syncOpenRouterAuth(trimmedApiKey);

	return mapValidationToStatus(validation, record.updatedAt);
}

/** Ensures the runtime has a valid, re-applied OpenRouter credential. */
export async function ensureOpenRouterAccess(): Promise<void> {
	const storedCredential = await readOpenRouterCredentialSecret();

	if (!storedCredential) {
		throw new OpenRouterCredentialError("missing");
	}

	const validation = await validateOpenRouterApiKey(storedCredential.apiKey);

	if (validation.state === "invalid") {
		throw new OpenRouterCredentialError("invalid", validation.message);
	}

	if (validation.state === "unreachable") {
		throw new OpenRouterCredentialError("validation", validation.message);
	}

	// Re-apply the credential before prompts so a restarted app process restores
	// OpenCode auth from the local secret file automatically.
	await syncOpenRouterAuth(storedCredential.apiKey);
}
