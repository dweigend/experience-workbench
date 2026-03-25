import { relative } from "node:path";

import { resolveExperienceFilePath } from "$lib/experiences/discovery.server";

import { runOpencodePrompt } from "./run-opencode-prompt.server";

export async function editExperienceFileWithOpencode(input: {
	experienceId: string;
	fileName: string;
	prompt: string;
}) {
	const filePath = await resolveExperienceFilePath(
		input.experienceId,
		input.fileName,
	);
	const relativeFilePath = relative(process.cwd(), filePath);

	const prompt = [
		`Edit only the file "${relativeFilePath}".`,
		"",
		"Rules:",
		`- Do not modify any file other than "${relativeFilePath}".`,
		"- Keep imports and exports valid.",
		"- Preserve the existing experience architecture.",
		"",
		"User request:",
		input.prompt,
	].join("\n");

	return runOpencodePrompt(`Edit ${input.fileName}`, prompt);
}
