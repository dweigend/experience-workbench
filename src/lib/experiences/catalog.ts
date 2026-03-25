// Registers the bench experiences that can be loaded by the browser preview harness.

import { manifest as cloudTowers } from "./cloud-towers";
import { manifest as gradientPrism } from "./gradient-prism";
import { manifest as mountainFlight } from "./mountain-flight";
import { manifest as shaderDemo } from "./shader-demo";
import type { ExperienceManifest } from "./types";

const CATALOG: Record<string, ExperienceManifest> = {
	"mountain-flight": mountainFlight,
	"shader-demo": shaderDemo,
	"gradient-prism": gradientPrism,
	"cloud-towers": cloudTowers,
};

export const DEFAULT_EXPERIENCE_ID = "mountain-flight";

export function getExperience(id: string): ExperienceManifest {
	const experience = CATALOG[id];

	if (!experience) {
		const available = Object.keys(CATALOG).join(", ");
		throw new Error(`Experience "${id}" not found. Available: [${available}]`);
	}

	return experience;
}

export function listExperiences(): ExperienceManifest[] {
	return Object.values(CATALOG);
}
