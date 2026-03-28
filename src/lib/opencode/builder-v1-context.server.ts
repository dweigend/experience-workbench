import {
  type ExperienceBuilderModuleId,
  getExperienceBuilderModuleDefinition,
} from "$lib/experiences/builder";
import { readExperienceFileSource } from "$lib/experiences/source.server";

import type { OpencodeBuilderSettings } from "./opencode-settings-store.server";

export interface BuilderContextFile {
  content: string;
  fileName: string;
}

export interface BuilderContextBundle {
  contextMarkdown: string;
  referenceFiles: BuilderContextFile[];
  targetFileName: string;
}

function getCodeFenceLanguage(fileName: string): string {
  if (fileName.endsWith(".md")) {
    return "md";
  }

  return "ts";
}

async function readOptionalReferenceFile(input: {
  experienceId: string;
  fileName: string;
}): Promise<BuilderContextFile | null> {
  try {
    const source = await readExperienceFileSource(input);
    return {
      content: source.content,
      fileName: source.fileName,
    };
  } catch {
    return null;
  }
}

export async function buildBuilderContextBundle(input: {
  builderSettings: OpencodeBuilderSettings;
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
}) {
  const module = getExperienceBuilderModuleDefinition(input.moduleId);
  const targetFileName = module.fileName;
  const requestedFiles = [
    "README.md",
    "manifest.ts",
    "state.ts",
    ...input.builderSettings.extraReferenceFiles,
  ].filter(
    (fileName, index, files) =>
      files.indexOf(fileName) === index && fileName !== targetFileName,
  );

  const loadedFiles = await Promise.all(
    requestedFiles.map((fileName) =>
      readOptionalReferenceFile({
        experienceId: input.experienceId,
        fileName,
      }),
    ),
  );
  const referenceFiles = loadedFiles
    .filter((file): file is BuilderContextFile => Boolean(file))
    .slice(0, 4);

  const contextMarkdown = [
    "# context.md",
    "",
    "## Builder task",
    `- Capability: ${module.title}`,
    `- Visibility: ${module.builderVisibility}`,
    `- Editable file: ${targetFileName}`,
    `- Experience: ${input.experienceId}`,
    "",
    "## Responsibility",
    module.description,
    "",
    "## Rules",
    ...module.rules.map((rule) => `- ${rule}`),
    "",
    "## Reference files",
    ...(referenceFiles.length > 0
      ? referenceFiles.map((file) => `- ${file.fileName}`)
      : ["- No extra reference files were available."]),
    "",
    ...referenceFiles.flatMap((file) => [
      `### ${file.fileName}`,
      `\`\`\`${getCodeFenceLanguage(file.fileName)}`,
      file.content.trim(),
      "```",
      "",
    ]),
  ].join("\n");

  return {
    contextMarkdown,
    referenceFiles,
    targetFileName,
  } satisfies BuilderContextBundle;
}
