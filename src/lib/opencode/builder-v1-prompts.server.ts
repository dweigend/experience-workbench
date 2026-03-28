import { readFile } from "node:fs/promises";

const TEMPLATE_URLS = {
	editFile: new URL("./prompts/builder-v1/edit-file.md", import.meta.url),
	fixRun: new URL("./prompts/builder-v1/fix-run.md", import.meta.url),
	improvePrompt: new URL("./prompts/builder-v1/improve-prompt.md", import.meta.url),
} as const;

type BuilderPromptTemplateId = keyof typeof TEMPLATE_URLS;

const cache = new Map<BuilderPromptTemplateId, string>();

export async function readBuilderPromptTemplate(id: BuilderPromptTemplateId) {
	const cached = cache.get(id);

	if (cached) {
		return cached;
	}

	const template = await readFile(TEMPLATE_URLS[id], "utf8");
	cache.set(id, template.trim());
	return template.trim();
}
