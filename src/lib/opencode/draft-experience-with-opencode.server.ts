import { relative } from "node:path";

import { resolveExperienceDirectory } from "$lib/experiences/discovery.server";

import { runOpencodePrompt } from "./run-opencode-prompt.server";

export async function draftExperienceWithOpencode(input: {
	experienceId: string;
	title: string;
	keywords: string[];
}) {
	const experienceDirectory = resolveExperienceDirectory(input.experienceId);
	const relativeDirectory = relative(process.cwd(), experienceDirectory);
	const keywordList =
		input.keywords.length > 0 ? input.keywords.join(", ") : "none provided";

	const prompt = [
		`Refine the new 3D experience scaffold in "${relativeDirectory}".`,
		`Title: ${input.title}`,
		`Keywords: ${keywordList}`,
		"",
		"Rules:",
		`- Only edit files inside "${relativeDirectory}".`,
		"- Keep the existing file structure and exports intact.",
		"- Preserve TypeScript compileability.",
		"- Flesh out the concept in manifest.ts, scene.ts, settings.ts and player.ts to match the title and keywords.",
		"- Keep shaders.ts as-is unless the concept clearly needs shader helpers.",
		"- Write concise, production-style code and comments.",
	].join("\n");

	return runOpencodePrompt(`Create ${input.title}`, prompt);
}
