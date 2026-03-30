// Reads filesystem-backed experience directories and files for the app shell
// and builder. Keep this module focused on disk discovery only so scaffold,
// source editing, and runtime loading stay separate concerns.

import { constants } from "node:fs";
import { access, readdir } from "node:fs/promises";
import { join } from "node:path";

import { listExperiences } from "./catalog";
import { experienceScaffoldPaths } from "./scaffold.server";

export interface ExperienceWorkspaceOption {
	id: string;
	name: string;
	files: string[];
	previewAvailable: boolean;
}

export async function listExperienceWorkspaceOptions(): Promise<ExperienceWorkspaceOption[]> {
	const manifests = listExperiences();
	const names = new Map(manifests.map((manifest) => [manifest.id, manifest.name]));
	const entries = await readdir(experienceScaffoldPaths.experiencesDir, {
		withFileTypes: true,
	});
	const directoryIds = entries
		.filter((entry) => entry.isDirectory() && entry.name !== "template")
		.map((entry) => entry.name);
	const availableIds = new Set(directoryIds);

	const registeredOptions = await Promise.all(
		manifests
			.filter((manifest) => availableIds.has(manifest.id))
			.map(async (manifest) => {
				const files = await listExperienceFiles(manifest.id);

				return {
					id: manifest.id,
					name: manifest.name,
					files,
					previewAvailable: files.includes("index.ts"),
				};
			}),
	);

	const extraIds = directoryIds
		.filter((id) => !names.has(id))
		.sort((left, right) => left.localeCompare(right));
	const extraOptions = await Promise.all(
		extraIds.map(async (id) => {
			const files = await listExperienceFiles(id);

			return {
				id,
				name: id,
				files,
				previewAvailable: files.includes("index.ts"),
			};
		}),
	);

	// Keep catalog order for registered experiences, then append extra folders so
	// ad-hoc local experiments remain visible without changing catalog ownership.
	return [...registeredOptions, ...extraOptions];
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
