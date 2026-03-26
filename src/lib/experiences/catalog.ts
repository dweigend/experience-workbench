// Registers the bench experiences that can be loaded by the browser preview harness.

// AUTO-IMPORTS START
import type { ExperienceManifest } from "./types";

// AUTO-IMPORTS END

const CATALOG: Record<string, ExperienceManifest> = {
  // AUTO-ENTRIES START
  // AUTO-ENTRIES END
};

export const DEFAULT_EXPERIENCE_ID = "";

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
