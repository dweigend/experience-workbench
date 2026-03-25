import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const EXPERIENCES_DIR = fileURLToPath(new URL(".", import.meta.url));
const TEMPLATE_DIR = join(EXPERIENCES_DIR, "template");
const CATALOG_PATH = join(EXPERIENCES_DIR, "catalog.ts");

const AUTO_IMPORTS_START = "// AUTO-IMPORTS START";
const AUTO_IMPORTS_END = "// AUTO-IMPORTS END";
const AUTO_ENTRIES_START = "// AUTO-ENTRIES START";
const AUTO_ENTRIES_END = "// AUTO-ENTRIES END";

export interface CreateExperienceScaffoldInput {
  title: string;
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

export function createSlugPart(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function createExperienceId(title: string, date = new Date()): string {
  const slug = createSlugPart(title) || "experience";
  return `${createTimestamp(date)}-${slug}`;
}

export function parseKeywords(value?: string): string[] {
  if (!value) return [];

  return value
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function createInitialDescription(title: string, keywords: string[]): string {
  if (keywords.length === 0) {
    return `${title} — generated from template`;
  }

  return `${title} — ${keywords.join(", ")}`;
}

function createCatalogAlias(id: string): string {
  return id
    .split("-")
    .filter(Boolean)
    .map((segment, index) =>
      index === 0
        ? segment.replace(/^[0-9]+/, (digits) => `experience${digits}`)
        : segment.charAt(0).toUpperCase() + segment.slice(1),
    )
    .join("");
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
    throw new Error(
      `Could not update catalog markers "${startMarker}" and "${endMarker}".`,
    );
  }

  if (content.includes(line)) {
    return content;
  }

  const insertionPoint = startIndex + startMarker.length;
  return `${content.slice(0, insertionPoint)}\n${line}${content.slice(insertionPoint)}`;
}

async function registerExperienceInCatalog(catalogPath: string, id: string) {
  const alias = createCatalogAlias(id);
  const importLine = `import { manifest as ${alias} } from "./${id}";`;
  const entryLine = `  "${id}": ${alias},`;

  let content = await readFile(catalogPath, "utf8");
  content = insertBetweenMarkers(
    content,
    AUTO_IMPORTS_START,
    AUTO_IMPORTS_END,
    importLine,
  );
  content = insertBetweenMarkers(
    content,
    AUTO_ENTRIES_START,
    AUTO_ENTRIES_END,
    entryLine,
  );
  await writeFile(catalogPath, content);
}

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
  const description = createInitialDescription(name, keywords);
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
  await registerExperienceInCatalog(catalogPath, id);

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
