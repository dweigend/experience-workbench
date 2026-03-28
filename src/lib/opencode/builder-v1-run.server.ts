import { basename } from "node:path";
import { writeFile } from "node:fs/promises";

import {
  type ExperienceBuilderModuleId,
  getExperienceBuilderModuleDefinition,
} from "$lib/experiences/builder";
import {
  listExperienceFiles,
  resolveExperienceFilePath,
} from "$lib/experiences/discovery.server";
import {
  readExperienceBuilderModuleSource,
  readExperienceFileSource,
} from "$lib/experiences/source.server";

import { createBuilderRestorePoint } from "./builder-v1-checkpoints.server";
import { buildBuilderContextBundle } from "./builder-v1-context.server";
import {
  type BuilderRunRecord,
  type BuilderValidationResult,
  readBuilderRunRecord,
  writeBuilderRunRecord,
} from "./builder-v1-runs.server";
import { runBuilderValidation } from "./builder-v1-validation.server";
import { readBuilderPromptTemplate } from "./builder-v1-prompts.server";
import { readOpencodeSettings } from "./opencode-settings-store.server";
import { runOpencodePrompt } from "./run-opencode-prompt.server";

function summarizePrompt(prompt: string) {
  return prompt.replace(/\s+/g, " ").trim().slice(0, 140) || "Builder prompt";
}

function formatValidationCommands(validationMode: "check" | "check_and_build") {
  return validationMode === "check_and_build"
    ? "`bun run check` and `bun run build`"
    : "`bun run check`";
}

async function snapshotExperienceFiles(experienceId: string) {
  const fileNames = await listExperienceFiles(experienceId);
  const snapshotEntries = await Promise.all(
    fileNames.map(async (fileName) => {
      const source = await readExperienceFileSource({
        experienceId,
        fileName,
      });

      return [fileName, source.content] as const;
    }),
  );

  return new Map(snapshotEntries);
}

async function restoreExperienceFile(input: {
  content: string;
  experienceId: string;
  fileName: string;
}) {
  const filePath = await resolveExperienceFilePath(
    input.experienceId,
    input.fileName,
  );
  await writeFile(filePath, input.content, "utf8");
}

function buildRunRecord(input: {
  answer: string;
  changedFiles: string[];
  errorMessage?: string | null;
  experienceId: string;
  fileName: string;
  mode: "edit" | "fix";
  moduleId: ExperienceBuilderModuleId;
  optimizedPrompt: string;
  rawPrompt: string;
  restorePointId: string | null;
  validation: BuilderValidationResult;
}): BuilderRunRecord {
  return {
    answer: input.answer,
    changedFiles: input.changedFiles,
    createdAt: new Date().toISOString(),
    errorMessage: input.errorMessage ?? null,
    experienceId: input.experienceId,
    fileName: input.fileName,
    mode: input.mode,
    moduleId: input.moduleId,
    optimizedPrompt: input.optimizedPrompt,
    rawPrompt: input.rawPrompt,
    restorePointId: input.restorePointId,
    status: input.validation.ok && !input.errorMessage ? "success" : "failed",
    validation: input.validation,
  };
}

export async function improveBuilderPrompt(input: {
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
  rawPrompt: string;
}) {
  const module = getExperienceBuilderModuleDefinition(input.moduleId);
  const template = await readBuilderPromptTemplate("improvePrompt");
  const prompt = [
    template,
    "",
    "Capability context:",
    `- Capability: ${module.title}`,
    `- File: ${module.fileName}`,
    `- Visibility: ${module.builderVisibility}`,
    `- Responsibility: ${module.description}`,
    ...module.rules.map((rule) => `- Rule: ${rule}`),
    "",
    "Raw request:",
    input.rawPrompt.trim(),
  ].join("\n");

  const result = await runOpencodePrompt(
    `Improve ${module.title} prompt`,
    prompt,
  );

  if (result.changedFiles.length > 0) {
    throw new Error("Prompt improvement must not edit files.");
  }

  return result.answer.trim();
}

async function executeBuilderRun(input: {
  experienceId: string;
  mode: "edit" | "fix";
  moduleId: ExperienceBuilderModuleId;
  optimizedPrompt: string;
  rawPrompt: string;
}) {
  const settings = await readOpencodeSettings();
  const module = getExperienceBuilderModuleDefinition(input.moduleId);
  const currentSource = await readExperienceBuilderModuleSource({
    experienceId: input.experienceId,
    moduleId: input.moduleId,
  });
  const experienceSnapshot = await snapshotExperienceFiles(input.experienceId);
  const restorePoint = settings.builder.autoCheckpoint
    ? await createBuilderRestorePoint({
        content: currentSource.content,
        experienceId: input.experienceId,
        fileName: currentSource.fileName,
        moduleId: input.moduleId,
        promptSummary: summarizePrompt(input.optimizedPrompt),
      })
    : null;
  const contextBundle = await buildBuilderContextBundle({
    builderSettings: settings.builder,
    experienceId: input.experienceId,
    moduleId: input.moduleId,
  });
  const template = await readBuilderPromptTemplate(
    input.mode === "fix" ? "fixRun" : "editFile",
  );
  const validationCommands = formatValidationCommands(
    settings.builder.validationMode,
  );
  const prompt = [
    template,
    "",
    "Editable capability:",
    `- ${module.title}`,
    `- Visibility: ${module.builderVisibility}`,
    "",
    "Editable file:",
    `- ${currentSource.fileName}`,
    "",
    "Read-only references:",
    ...(contextBundle.referenceFiles.length > 0
      ? contextBundle.referenceFiles.map((file) => `- ${file.fileName}`)
      : ["- none"]),
    "",
    "Validation commands:",
    `- Run ${validationCommands} before finishing.`,
    "",
    contextBundle.contextMarkdown,
    "",
    "User request:",
    input.optimizedPrompt.trim(),
  ].join("\n");

  const result = await runOpencodePrompt(
    `Builder ${module.title} ${input.mode}`,
    prompt,
  );

  const changedBaseNames = result.changedFiles.map((file) => basename(file));
  const unauthorizedFiles = changedBaseNames.filter(
    (fileName) => fileName !== currentSource.fileName,
  );

  for (const fileName of unauthorizedFiles) {
    const previousContent = experienceSnapshot.get(fileName);

    if (previousContent == null) {
      continue;
    }

    await restoreExperienceFile({
      content: previousContent,
      experienceId: input.experienceId,
      fileName,
    });
  }

  let validation = await runBuilderValidation(settings.builder.validationMode);
  let errorMessage: string | null = null;

  if (unauthorizedFiles.length > 0) {
    errorMessage = `OpenCode edited files outside the allowed scope: ${unauthorizedFiles.join(", ")}. These files were restored automatically.`;
    validation = {
      ok: false,
      steps: [
        {
          command: "scope-check",
          ok: false,
          output: errorMessage,
        },
        ...validation.steps,
      ],
    };
  }

  const record = buildRunRecord({
    answer: result.answer,
    changedFiles: result.changedFiles,
    errorMessage,
    experienceId: input.experienceId,
    fileName: currentSource.fileName,
    mode: input.mode,
    moduleId: input.moduleId,
    optimizedPrompt: input.optimizedPrompt,
    rawPrompt: input.rawPrompt,
    restorePointId: restorePoint?.id ?? null,
    validation,
  });

  await writeBuilderRunRecord(record);

  return {
    record,
    restorePoint,
  };
}

export async function runBuilderEdit(input: {
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
  prompt: string;
}) {
  return executeBuilderRun({
    experienceId: input.experienceId,
    mode: "edit",
    moduleId: input.moduleId,
    optimizedPrompt: input.prompt,
    rawPrompt: input.prompt,
  });
}

export async function runBuilderFix(input: {
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
}) {
  const lastRun = await readBuilderRunRecord({
    experienceId: input.experienceId,
    moduleId: input.moduleId,
  });

  if (!lastRun) {
    throw new Error("No previous builder run is available for a fix attempt.");
  }

  const validationSummary = lastRun.validation.steps
    .map((step) =>
      `${step.command}: ${step.ok ? "ok" : "failed"}\n${step.output}`.trim(),
    )
    .join("\n\n");
  const fixPrompt = [
    "Repair the last builder run.",
    "",
    "Original prompt:",
    lastRun.optimizedPrompt,
    "",
    "Validation output:",
    validationSummary || "No validation output was captured.",
  ].join("\n");

  return executeBuilderRun({
    experienceId: input.experienceId,
    mode: "fix",
    moduleId: input.moduleId,
    optimizedPrompt: fixPrompt,
    rawPrompt: lastRun.rawPrompt,
  });
}
