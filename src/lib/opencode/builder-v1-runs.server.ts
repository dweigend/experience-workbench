import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { ExperienceBuilderModuleId } from "$lib/experiences/builder";

export interface BuilderValidationStep {
  command: string;
  ok: boolean;
  output: string;
}

export interface BuilderValidationResult {
  ok: boolean;
  steps: BuilderValidationStep[];
}

export interface BuilderRunRecord {
  answer: string;
  changedFiles: string[];
  createdAt: string;
  errorMessage: string | null;
  experienceId: string;
  fileName: string;
  mode: "edit" | "fix" | "rollback";
  moduleId: ExperienceBuilderModuleId;
  optimizedPrompt: string;
  rawPrompt: string;
  restorePointId: string | null;
  status: "failed" | "success";
  validation: BuilderValidationResult;
}

function getRunStatePath(
  experienceId: string,
  moduleId: ExperienceBuilderModuleId,
) {
  return join(
    process.cwd(),
    ".local",
    "builder-v1",
    "runs",
    experienceId,
    moduleId,
    "latest.json",
  );
}

export async function writeBuilderRunRecord(record: BuilderRunRecord) {
  const filePath = getRunStatePath(record.experienceId, record.moduleId);
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(record, null, 2), "utf8");
}

export async function readBuilderRunRecord(input: {
  experienceId: string;
  moduleId: ExperienceBuilderModuleId;
}): Promise<BuilderRunRecord | null> {
  try {
    return JSON.parse(
      await readFile(
        getRunStatePath(input.experienceId, input.moduleId),
        "utf8",
      ),
    ) as BuilderRunRecord;
  } catch {
    return null;
  }
}
