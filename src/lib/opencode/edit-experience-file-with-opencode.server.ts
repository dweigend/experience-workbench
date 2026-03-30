import { relative } from "node:path";

import { resolveExperienceFilePath } from "$lib/experiences/discovery.server";
import {
	type ExperienceFileSource,
	readExperienceFileSource,
} from "$lib/experiences/source.server";

import { type OpencodePromptResult, runOpencodePrompt } from "./run-opencode-prompt.server";

export interface ExperienceFileEditResult extends OpencodePromptResult {
	afterSource: ExperienceFileSource;
	beforeSource: ExperienceFileSource;
	targetFilePath: string;
}

function buildSingleFileEditPrompt(input: {
	contextLines?: string[];
	currentSource: ExperienceFileSource;
	relativeFilePath: string;
	request: string;
}) {
	const language = input.currentSource.fileName.endsWith(".ts") ? "ts" : "";
	const context = input.contextLines?.filter((line) => line.trim().length > 0) ?? [];

	return [
		"Use this as a strict single-file edit task.",
		"",
		"File contract:",
		`- Edit only "${input.relativeFilePath}".`,
		`- Keep all other files untouched.`,
		"- Keep imports, exports, and public contracts valid.",
		"- Use the file snapshot below as the current source of truth.",
		"- Keep the resulting code small, local, and production-ready.",
		...(context.length > 0 ? ["", ...context] : []),
		"",
		"Editable file snapshot:",
		`\`\`\`${language}`,
		input.currentSource.content.trimEnd(),
		"```",
		"",
		"User request:",
		input.request.trim(),
	].join("\n");
}

export async function editExperienceFileWithOpencode(input: {
	contextLines?: string[];
	currentSource?: ExperienceFileSource;
	experienceId: string;
	fileName: string;
	keepSession?: boolean;
	prompt: string;
	title?: string;
}): Promise<ExperienceFileEditResult> {
	const filePath = await resolveExperienceFilePath(input.experienceId, input.fileName);
	const beforeSource =
		input.currentSource ??
		(await readExperienceFileSource({
			experienceId: input.experienceId,
			fileName: input.fileName,
		}));
	const relativeFilePath = relative(process.cwd(), filePath);
	const result = await runOpencodePrompt(
		input.title ?? `Edit ${input.fileName}`,
		buildSingleFileEditPrompt({
			contextLines: input.contextLines,
			currentSource: beforeSource,
			relativeFilePath,
			request: input.prompt,
		}),
		{
			keepSession: input.keepSession,
		},
	);
	const afterSource = await readExperienceFileSource({
		experienceId: input.experienceId,
		fileName: input.fileName,
	});

	return {
		...result,
		afterSource,
		beforeSource,
		targetFilePath: relativeFilePath.replace(/\\/g, "/"),
	};
}
