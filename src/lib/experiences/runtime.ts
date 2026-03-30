// Owns preview-only runtime resolution for experiences. This module is the
// single lazy boundary between shell-safe metadata and executable experience
// code, and must only use lazy imports so broken experiences fail inside the
// preview surface instead of during app bootstrap.

import { TEMPLATE_PREVIEW_ID } from "./catalog";
import type { ExperienceManifest } from "./types";

interface ExperienceRuntimeModule {
	manifest: ExperienceManifest;
}

export type PreviewRuntimePhase = "import" | "setup" | "tick";

export class PreviewRuntimeError extends Error {
	phase: PreviewRuntimePhase;
	override cause?: unknown;

	constructor(input: {
		phase: PreviewRuntimePhase;
		message: string;
		cause?: unknown;
	}) {
		super(input.message);
		this.name = "PreviewRuntimeError";
		this.phase = input.phase;
		this.cause = input.cause;
	}
}

const experienceRuntimeModules = import.meta.glob<ExperienceRuntimeModule>("./*/index.ts");

function resolveRuntimeModulePath(id: string): string {
	if (id === TEMPLATE_PREVIEW_ID) {
		return "./template/index.ts";
	}

	return `./${id}/index.ts`;
}

function getErrorMessage(cause: unknown, fallbackMessage: string): string {
	if (cause instanceof Error && cause.message.trim()) {
		return cause.message;
	}

	if (typeof cause === "string" && cause.trim()) {
		return cause;
	}

	return fallbackMessage;
}

export function hasExperienceRuntime(id: string): boolean {
	const modulePath = resolveRuntimeModulePath(id);
	return modulePath in experienceRuntimeModules;
}

export function normalizePreviewRuntimeError(
	phase: PreviewRuntimePhase,
	cause: unknown,
	fallbackMessage: string,
): PreviewRuntimeError {
	if (cause instanceof PreviewRuntimeError) {
		return cause;
	}

	return new PreviewRuntimeError({
		phase,
		message: getErrorMessage(cause, fallbackMessage),
		cause,
	});
}

export async function loadExperienceManifest(id: string): Promise<ExperienceManifest> {
	const modulePath = resolveRuntimeModulePath(id);
	const importer = experienceRuntimeModules[modulePath];

	if (!importer) {
		throw new PreviewRuntimeError({
			phase: "import",
			message: `Experience "${id}" not found.`,
		});
	}

	try {
		const module = await importer();
		return module.manifest;
	} catch (cause) {
		throw normalizePreviewRuntimeError("import", cause, `Failed to import experience "${id}".`);
	}
}
