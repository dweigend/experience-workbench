import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  type ExperienceBuilderModuleId,
  getExperienceBuilderModuleDefinition,
} from "$lib/experiences/builder";
import { resolveExperienceFilePath } from "$lib/experiences/discovery.server";

export interface BuilderRestorePoint {
  createdAt: string;
  fileName: string;
  id: string;
  moduleId: ExperienceBuilderModuleId;
  promptSummary: string;
}

interface BuilderRestorePointFile extends BuilderRestorePoint {
  content: string;
  experienceId: string;
}

function getRestorePointDirectory(
  experienceId: string,
  moduleId: ExperienceBuilderModuleId,
) {
  return join(
    process.cwd(),
    ".local",
    "builder-v1",
    "restore-points",
    experienceId,
    moduleId,
  );
}

function sanitizeSummary(summary: string) {
  return (
    summary.replace(/\s+/g, " ").trim().slice(0, 140) || "Builder restore point"
  );
}

export async function createBuilderRestorePoint(input: {
  content: string;
  experienceId: string;
  fileName: string;
  moduleId: ExperienceBuilderModuleId;
  promptSummary: string;
}) {
  const createdAt = new Date().toISOString();
  const id = createdAt.replace(/[:.]/g, "-");
  const directory = getRestorePointDirectory(
    input.experienceId,
    input.moduleId,
  );

  await mkdir(directory, { recursive: true });

  const payload: BuilderRestorePointFile = {
    content: input.content,
    createdAt,
    experienceId: input.experienceId,
    fileName: input.fileName,
    id,
    moduleId: input.moduleId,
    promptSummary: sanitizeSummary(input.promptSummary),
  };

  await writeFile(
    join(directory, `${id}.json`),
    JSON.stringify(payload, null, 2),
    "utf8",
  );

  return payload;
}

async function readRestorePointFile(
  filePath: string,
): Promise<BuilderRestorePointFile> {
  return JSON.parse(
    await readFile(filePath, "utf8"),
  ) as BuilderRestorePointFile;
}

export async function listBuilderRestorePoints(input: {
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
}): Promise<BuilderRestorePoint[]> {
  const directory = getRestorePointDirectory(
    input.experienceId,
    input.moduleId,
  );

  try {
    const entries = await readdir(directory, { withFileTypes: true });
    const points = await Promise.all(
      entries
        .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
        .map((entry) => readRestorePointFile(join(directory, entry.name))),
    );

    return points
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map(
        ({ content: _content, experienceId: _experienceId, ...point }) => point,
      );
  } catch {
    return [];
  }
}

export async function restoreLatestBuilderRestorePoint(input: {
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
}) {
  const [latest] = await listBuilderRestorePoints(input);

  if (!latest) {
    throw new Error("No restore point is available for this module yet.");
  }

  const directory = getRestorePointDirectory(
    input.experienceId,
    input.moduleId,
  );
  const payload = await readRestorePointFile(
    join(directory, `${latest.id}.json`),
  );
  const module = getExperienceBuilderModuleDefinition(input.moduleId);
  const filePath = await resolveExperienceFilePath(
    input.experienceId,
    module.fileName,
  );

  await writeFile(filePath, payload.content, "utf8");

  return latest;
}
