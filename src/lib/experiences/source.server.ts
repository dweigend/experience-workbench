// Owns builder-oriented file reads and writes for experiences. This module
// keeps optimistic revision checks close to file IO so routes and OpenCode
// flows can stay small and conflict-aware.

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

import { type ExperienceBuilderModuleId, getExperienceBuilderModuleDefinition } from "./builder";
import { resolveExperienceFilePath } from "./discovery.server";

export interface ExperienceFileSource {
	fileName: string;
	content: string;
	revision: string;
}

export interface ExperienceBuilderModuleSource extends ExperienceFileSource {
	moduleId: ExperienceBuilderModuleId;
	title: string;
}

export class ExperienceSourceConflictError extends Error {
	constructor(message = "The file changed on disk. Reload and review before saving again.") {
		super(message);
		this.name = "ExperienceSourceConflictError";
	}
}

/** Reads one experience file and returns its current revision hash. */
export async function readExperienceFileSource(input: {
	experienceId: string;
	fileName: string;
}): Promise<ExperienceFileSource> {
	const filePath = await resolveExperienceFilePath(input.experienceId, input.fileName);
	const content = await readFile(filePath, "utf8");

	return {
		fileName: input.fileName,
		content,
		revision: createRevision(content),
	};
}

/** Writes one experience file if the caller still targets the current revision. */
export async function writeExperienceFileSource(input: {
	experienceId: string;
	fileName: string;
	content: string;
	baseRevision: string;
}): Promise<ExperienceFileSource> {
	const current = await readExperienceFileSource({
		experienceId: input.experienceId,
		fileName: input.fileName,
	});

	if (current.revision !== input.baseRevision) {
		throw new ExperienceSourceConflictError();
	}

	const filePath = await resolveExperienceFilePath(input.experienceId, input.fileName);
	await writeFile(filePath, input.content, "utf8");

	return {
		fileName: input.fileName,
		content: input.content,
		revision: createRevision(input.content),
	};
}

/** Resolves the selected builder module to its backing file and reads it. */
export async function readExperienceBuilderModuleSource(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
}): Promise<ExperienceBuilderModuleSource> {
	const module = getExperienceBuilderModuleDefinition(input.moduleId);
	const source = await readExperienceFileSource({
		experienceId: input.experienceId,
		fileName: module.fileName,
	});

	return {
		...source,
		moduleId: module.id,
		title: module.title,
	};
}

/** Writes the backing file for the selected builder module. */
export async function writeExperienceBuilderModuleSource(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
	content: string;
	baseRevision: string;
}): Promise<ExperienceBuilderModuleSource> {
	const module = getExperienceBuilderModuleDefinition(input.moduleId);
	const source = await writeExperienceFileSource({
		experienceId: input.experienceId,
		fileName: module.fileName,
		content: input.content,
		baseRevision: input.baseRevision,
	});

	return {
		...source,
		moduleId: module.id,
		title: module.title,
	};
}

function createRevision(content: string): string {
	return createHash("sha256").update(content).digest("hex");
}
