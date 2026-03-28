import { relative } from "node:path";

import {
  getExperienceBuilderModuleDefinition,
  type ExperienceBuilderModuleId,
} from "$lib/experiences/builder";
import { resolveExperienceFilePath } from "$lib/experiences/discovery.server";

import { runOpencodePrompt } from "./run-opencode-prompt.server";

export async function editExperienceModuleWithOpencode(input: {
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
  prompt: string;
}) {
  const module = getExperienceBuilderModuleDefinition(input.moduleId);
  const filePath = await resolveExperienceFilePath(
    input.experienceId,
    module.fileName,
  );
  const relativeFilePath = relative(process.cwd(), filePath);

  const prompt = [
    `Edit only the file "${relativeFilePath}".`,
    "",
    "Rules:",
    `- Do not modify any file other than "${relativeFilePath}".`,
    "- Keep imports, exports, and TypeScript compileability valid.",
    "- Preserve the experience architecture and the existing public contract.",
    `- Treat this as a ${module.builderVisibility} builder target.`,
    ...module.rules.map((rule) => `- ${rule}`),
    "",
    "User request:",
    input.prompt,
  ].join("\n");

  return runOpencodePrompt(`Edit ${module.title}`, prompt);
}
