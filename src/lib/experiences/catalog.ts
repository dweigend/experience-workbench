// Owns shell-safe experience metadata for routing, navigation, and builder
// selection. This file must stay free of executable runtime imports so broken
// experience code cannot crash the app shell during load.

import type { ExperienceManifest } from "./types";

export type ExperienceCatalogEntry = Pick<
	ExperienceManifest,
	"id" | "name" | "description" | "version" | "author" | "thumbnail"
>;

const CATALOG: Record<string, ExperienceCatalogEntry> = {
	// AUTO-ENTRIES START
	"20260328-152900-test-project": {
		id: "20260328-152900-test-project",
		name: "Test Project",
		description: "Test Project — generated from template",
		version: "0.1.0",
		author: "OpenCode",
	},
	// AUTO-ENTRIES END
};

export const TEMPLATE_PREVIEW_ID = "template-preview";
export const TEMPLATE_PREVIEW_ENTRY: ExperienceCatalogEntry = {
	id: TEMPLATE_PREVIEW_ID,
	name: "Template Preview",
	description: "Fly the current builder template directly.",
	version: "0.1.0",
	author: "Template",
};

export const DEFAULT_EXPERIENCE_ID = "";

export function getExperienceMetadata(id: string): ExperienceCatalogEntry | null {
	if (id === TEMPLATE_PREVIEW_ID) {
		return TEMPLATE_PREVIEW_ENTRY;
	}

	return CATALOG[id] ?? null;
}

export function hasExperienceMetadata(id: string): boolean {
	return getExperienceMetadata(id) !== null;
}

export function listExperiences(): ExperienceCatalogEntry[] {
	return Object.values(CATALOG);
}
