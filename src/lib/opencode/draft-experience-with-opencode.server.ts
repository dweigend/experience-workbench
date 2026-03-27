import { relative } from "node:path";

import { listExperienceFiles, resolveExperienceDirectory } from "$lib/experiences/discovery.server";

import { runOpencodePrompt } from "./run-opencode-prompt.server";

export async function draftExperienceWithOpencode(input: {
	experienceId: string;
	title: string;
	description?: string;
	keywords: string[];
}) {
	const experienceDirectory = resolveExperienceDirectory(input.experienceId);
	const relativeDirectory = relative(process.cwd(), experienceDirectory);
	const keywordList = input.keywords.length > 0 ? input.keywords.join(", ") : "none provided";
	const fileNames = await listExperienceFiles(input.experienceId);
	const usesBuilderTemplate =
		fileNames.includes("parameters.ts") &&
		fileNames.includes("state.ts") &&
		fileNames.includes("shaders.ts") &&
		fileNames.includes("world.ts") &&
		fileNames.includes("environment.ts");
	const focusFiles = usesBuilderTemplate
		? "manifest.ts, parameters.ts, shaders.ts, world.ts, environment.ts, settings.ts, and player.ts"
		: "manifest.ts, scene.ts, settings.ts, and player.ts";

	const prompt = [
		`Refine the new 3D experience scaffold in "${relativeDirectory}".`,
		`Title: ${input.title}`,
		`Description: ${input.description?.trim() || "none provided"}`,
		`Keywords: ${keywordList}`,
		"",
		"Rules:",
		`- Only edit files inside "${relativeDirectory}".`,
		"- Keep the existing file structure and exports intact.",
		"- Preserve TypeScript compileability.",
		`- Flesh out the concept in ${focusFiles} to match the title and keywords.`,
		usesBuilderTemplate
			? "- Keep state.ts aligned with the runtime data the experience actually needs."
			: "- Keep shaders.ts as-is unless the concept clearly needs shader helpers.",
		"- Write concise, production-style code and comments.",
	].join("\n");

	return runOpencodePrompt(`Create ${input.title}`, prompt);
}
