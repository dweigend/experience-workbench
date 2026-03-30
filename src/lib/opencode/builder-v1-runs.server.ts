import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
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
	guardLimit: number | null;
	mode: "edit" | "fix" | "rollback";
	moduleId: ExperienceBuilderModuleId;
	optimizedPrompt: string;
	rawPrompt: string;
	restorePointId: string | null;
	retryCount: number;
	sessionId: string | null;
	status: "aborted" | "failed" | "running" | "success";
	validation: BuilderValidationResult;
}

const BUILDER_RUN_LOCK_STALE_MS = 5 * 60 * 1000;

function getRunStatePath(experienceId: string, moduleId: ExperienceBuilderModuleId) {
	return join(process.cwd(), ".local", "builder-v1", "runs", experienceId, moduleId, "latest.json");
}

function getRunLockPath(experienceId: string, moduleId: ExperienceBuilderModuleId) {
	return join(process.cwd(), ".local", "builder-v1", "runs", experienceId, moduleId, "lock");
}

async function acquireRunLock(lockPath: string) {
	try {
		await mkdir(lockPath);
		return;
	} catch {
		const lockStats = await stat(lockPath).catch(() => null);
		const lockAgeMs = lockStats ? Date.now() - lockStats.mtimeMs : 0;

		if (lockStats && lockAgeMs <= BUILDER_RUN_LOCK_STALE_MS) {
			throw new Error("A builder run is already starting for this file.");
		}

		await rm(lockPath, { force: true, recursive: true }).catch(() => undefined);

		try {
			await mkdir(lockPath);
			return;
		} catch {
			throw new Error("A builder run is already starting for this file.");
		}
	}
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
			await readFile(getRunStatePath(input.experienceId, input.moduleId), "utf8"),
		) as BuilderRunRecord;
	} catch {
		return null;
	}
}

export async function withBuilderRunLock<T>(
	input: {
		experienceId: string;
		moduleId: ExperienceBuilderModuleId;
	},
	task: () => Promise<T>,
): Promise<T> {
	const lockPath = getRunLockPath(input.experienceId, input.moduleId);
	await mkdir(dirname(lockPath), { recursive: true });

	await acquireRunLock(lockPath);

	try {
		return await task();
	} finally {
		await rm(lockPath, { force: true, recursive: true }).catch(() => undefined);
	}
}
