// Scaffolds new experiences from the local template and registers them in the
// shell-safe catalog. Keep template copy, manifest mutation, and catalog
// registration together here instead of spreading scaffold logic across routes.

import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const EXPERIENCES_DIR = fileURLToPath(new URL(".", import.meta.url));
const TEMPLATE_DIR = join(EXPERIENCES_DIR, "template");
const CATALOG_PATH = join(EXPERIENCES_DIR, "catalog.ts");

const AUTO_ENTRIES_START = "// AUTO-ENTRIES START";
const AUTO_ENTRIES_END = "// AUTO-ENTRIES END";

export interface CreateExperienceScaffoldInput {
	title: string;
	description?: string;
	keywords?: string;
	author?: string;
	rootDir?: string;
}

export interface CreatedExperienceScaffold {
	id: string;
	name: string;
	directory: string;
	keywords: string[];
}

/** Builds the canonical timestamp prefix used in experience directory names. */
export function createTimestamp(date = new Date()): string {
	const parts = [
		date.getFullYear(),
		String(date.getMonth() + 1).padStart(2, "0"),
		String(date.getDate()).padStart(2, "0"),
		String(date.getHours()).padStart(2, "0"),
		String(date.getMinutes()).padStart(2, "0"),
		String(date.getSeconds()).padStart(2, "0"),
	];

	return `${parts[0]}${parts[1]}${parts[2]}-${parts[3]}${parts[4]}${parts[5]}`;
}

/** Converts a free-form title into the slug portion of the experience id. */
export function createSlugPart(value: string): string {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.replace(/-{2,}/g, "-");
}

/** Generates a unique experience id from timestamp plus title slug. */
export function createExperienceId(title: string, date = new Date()): string {
	const slug = createSlugPart(title) || "experience";
	return `${createTimestamp(date)}-${slug}`;
}

/** Normalizes comma- or newline-separated keywords into a compact array. */
export function parseKeywords(value?: string): string[] {
	if (!value) return [];

	return value
		.split(/[,\n]/)
		.map((part) => part.trim())
		.filter(Boolean);
}

function createInitialDescription(title: string, keywords: string[], description?: string): string {
	if (description?.trim()) {
		return description.trim();
	}

	if (keywords.length === 0) {
		return `${title} — generated from template`;
	}

	return `${title} — ${keywords.join(", ")}`;
}

function replaceManifestPlaceholders(
	content: string,
	{
		id,
		title,
		description,
		author,
	}: { id: string; title: string; description: string; author: string },
) {
	return content
		.replace('id: "my-experience"', `id: "${id}"`)
		.replace('name: "My Experience"', `name: "${title}"`)
		.replace(
			'description: "TODO: Beschreibe deine Experience in einem Satz"',
			`description: "${description}"`,
		)
		.replace('author: "TODO: Dein Name"', `author: "${author}"`);
}

function insertBetweenMarkers(
	content: string,
	startMarker: string,
	endMarker: string,
	line: string,
): string {
	const startIndex = content.indexOf(startMarker);
	const endIndex = content.indexOf(endMarker);

	if (startIndex === -1 || endIndex === -1 || startIndex > endIndex) {
		throw new Error(`Could not update catalog markers "${startMarker}" and "${endMarker}".`);
	}

	if (content.includes(line)) {
		return content;
	}

	const insertionPoint = startIndex + startMarker.length;
	return `${content.slice(0, insertionPoint)}\n${line}${content.slice(insertionPoint)}`;
}

function createCatalogEntryLiteral(input: {
	id: string;
	title: string;
	description: string;
	author: string;
}): string {
	return `{
    id: ${JSON.stringify(input.id)},
    name: ${JSON.stringify(input.title)},
    description: ${JSON.stringify(input.description)},
    version: "0.1.0",
    author: ${JSON.stringify(input.author)},
  }`;
}

async function registerExperienceInCatalog(input: {
	catalogPath: string;
	id: string;
	title: string;
	description: string;
	author: string;
}) {
	let content = await readFile(input.catalogPath, "utf8");

	// Keep generated entries inside the marked block so manual metadata can stay
	// stable around the auto-managed section.
	const entryLine = `  "${input.id}": ${createCatalogEntryLiteral({
		id: input.id,
		title: input.title,
		description: input.description,
		author: input.author,
	})},`;
	content = insertBetweenMarkers(content, AUTO_ENTRIES_START, AUTO_ENTRIES_END, entryLine);
	await writeFile(input.catalogPath, content);
}

/** Copies the template, rewrites the manifest, and registers the new catalog entry. */
export async function createExperienceScaffold(
	input: CreateExperienceScaffoldInput,
): Promise<CreatedExperienceScaffold> {
	const name = input.title.trim();

	if (!name) {
		throw new Error("Title is required.");
	}

	const keywords = parseKeywords(input.keywords);
	const id = createExperienceId(name);
	const author = input.author?.trim() || "OpenCode";
	const description = createInitialDescription(name, keywords, input.description);
	const rootDir = input.rootDir ? resolve(input.rootDir) : EXPERIENCES_DIR;
	const templateDir = join(rootDir, "template");
	const targetDir = join(rootDir, id);
	const catalogPath = join(rootDir, "catalog.ts");

	await mkdir(targetDir, { recursive: false });
	await cp(templateDir, targetDir, { recursive: true });

	const manifestPath = join(targetDir, "manifest.ts");
	const manifest = await readFile(manifestPath, "utf8");
	const updatedManifest = replaceManifestPlaceholders(manifest, {
		id,
		title: name,
		description,
		author,
	});

	await writeFile(manifestPath, updatedManifest);
	await registerExperienceInCatalog({
		author,
		catalogPath,
		description,
		id,
		title: name,
	});

	return {
		id,
		name,
		directory: targetDir,
		keywords,
	};
}

export const experienceScaffoldPaths = {
	experiencesDir: EXPERIENCES_DIR,
	templateDir: TEMPLATE_DIR,
	catalogPath: CATALOG_PATH,
};
