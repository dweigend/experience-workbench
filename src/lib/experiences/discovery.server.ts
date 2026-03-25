import { access, readdir } from "node:fs/promises";
import { constants } from "node:fs";
import { join } from "node:path";

import { listExperiences } from "./catalog";
import { experienceScaffoldPaths } from "./scaffold.server";

export interface ExperienceWorkspaceOption {
	id: string;
	name: string;
	files: string[];
}

export async function listExperienceWorkspaceOptions(): Promise<ExperienceWorkspaceOption[]> {
	const manifests = listExperiences();
	const names = new Map(manifests.map((manifest) => [manifest.id, manifest.name]));
	const entries = await readdir(experienceScaffoldPaths.experiencesDir, { withFileTypes: true });

	const options = await Promise.all(
		entries
			.filter((entry) => entry.isDirectory() && entry.name !== "template")
			.map(async (entry) => ({
				id: entry.name,
				name: names.get(entry.name) ?? entry.name,
				files: await listExperienceFiles(entry.name),
			})),
	);

	return options.sort((left, right) => left.name.localeCompare(right.name));
}

export async function listExperienceFiles(experienceId: string): Promise<string[]> {
	const experienceDir = resolveExperienceDirectory(experienceId);
	const entries = await readdir(experienceDir, { withFileTypes: true });

	return entries
		.filter((entry) => entry.isFile())
		.map((entry) => entry.name)
		.sort((left, right) => left.localeCompare(right));
}

export function resolveExperienceDirectory(experienceId: string): string {
	return join(experienceScaffoldPaths.experiencesDir, experienceId);
}

export async function resolveExperienceFilePath(
	experienceId: string,
	fileName: string,
): Promise<string> {
	if (!/^[a-z0-9][a-z0-9-]*$/i.test(experienceId)) {
		throw new Error("Invalid experience id.");
	}

	if (!/^[a-z0-9._-]+$/i.test(fileName) || fileName.includes("/")) {
		throw new Error("Invalid file name.");
	}

	const filePath = join(resolveExperienceDirectory(experienceId), fileName);
	await access(filePath, constants.F_OK);

	return filePath;
}
