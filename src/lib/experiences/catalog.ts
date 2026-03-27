// Registers the bench experiences that can be loaded by the browser preview harness.

// AUTO-IMPORTS START
import { manifest as experience20260327125724Garten } from "./20260327-125724-garten";
import { manifest as templateManifest } from "./template";
import type { ExperienceManifest } from "./types";

// AUTO-IMPORTS END

const CATALOG: Record<string, ExperienceManifest> = {
  // AUTO-ENTRIES START
  "20260327-125724-garten": experience20260327125724Garten,
  // AUTO-ENTRIES END
};

export const TEMPLATE_PREVIEW_ID = "template-preview";
export const TEMPLATE_PREVIEW_MANIFEST: ExperienceManifest = {
  ...templateManifest,
  id: TEMPLATE_PREVIEW_ID,
  name: "Template Preview",
  description:
    "Fly and test the current builder template without scaffolding a new experience.",
  author: "Template",
};

export const DEFAULT_EXPERIENCE_ID = "";

export function getExperience(id: string): ExperienceManifest {
  if (id === TEMPLATE_PREVIEW_ID) {
    return TEMPLATE_PREVIEW_MANIFEST;
  }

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
