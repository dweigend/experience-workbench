import { relative } from "node:path";

import {
  listExperienceFiles,
  resolveExperienceDirectory,
} from "$lib/experiences/discovery.server";

import { runOpencodePrompt } from "./run-opencode-prompt.server";

export async function draftExperienceWithOpencode(input: {
  experienceId: string;
  title: string;
  description?: string;
  keywords: string[];
}) {
  const experienceDirectory = resolveExperienceDirectory(input.experienceId);
  const relativeDirectory = relative(process.cwd(), experienceDirectory);
  const keywordList =
    input.keywords.length > 0 ? input.keywords.join(", ") : "none provided";
  const fileNames = await listExperienceFiles(input.experienceId);
  const focusFiles = [
    "manifest.ts",
    "state.ts",
    "terrain.ts",
    "sky.ts",
    "atmosphere.ts",
    "materials.ts",
    "objects.ts",
    "effects.ts",
    "sounds.ts",
    "lights.ts",
  ]
    .filter((fileName) => fileNames.includes(fileName))
    .join(", ");

  const prompt = [
    `Refine the new 3D experience scaffold in "${relativeDirectory}".`,
    `Title: ${input.title}`,
    `Description: ${input.description?.trim() || "none provided"}`,
    `Keywords: ${keywordList}`,
    "",
    "Rules:",
    `- Only edit files inside "${relativeDirectory}".`,
    "- Keep the existing file structure and exports intact.",
    "- Preserve TypeScript compileability.",
    `- Flesh out the concept in ${focusFiles} to match the title and keywords.`,
    "- Keep manifest.ts focused on orchestration only.",
    "- Keep state.ts aligned with the runtime data the experience actually needs.",
    "- Keep direct controls local to the visible layer files.",
    "- Write concise, production-style code and comments.",
  ].join("\n");

  return runOpencodePrompt(`Create ${input.title}`, prompt);
}
