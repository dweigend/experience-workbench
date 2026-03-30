/*
 * Builder run orchestration for the MVP single-file flow.
 *
 * This module keeps the builder edit path intentionally small:
 * read one module file, ask OpenCode to edit exactly that file, validate the
 * result, and persist one run record for the UI.
 *
 * It does not manage async sessions, custom builder agents, background
 * finalizers, or workspace-wide discovery.
 */

import { writeFile } from "node:fs/promises";

import {
	type ExperienceBuilderModuleId,
	getExperienceBuilderModuleDefinition,
} from "$lib/experiences/builder";
import { resolveExperienceFilePath } from "$lib/experiences/discovery.server";
import { readExperienceBuilderModuleSource } from "$lib/experiences/source.server";

import { createBuilderRestorePoint } from "./builder-v1-checkpoints.server";
import { editExperienceFileWithOpencode } from "./edit-experience-file-with-opencode.server";
import {
	type BuilderRunRecord,
	type BuilderValidationResult,
	readBuilderRunRecord,
	withBuilderRunLock,
	writeBuilderRunRecord,
} from "./builder-v1-runs.server";
import { readBuilderPromptTemplate } from "./builder-v1-prompts.server";
import { runBuilderValidation } from "./builder-v1-validation.server";
import { readOpencodeSettings } from "./opencode-settings-store.server";
import {
	deleteOpencodeSession,
	revertOpencodePromptResult,
	runOpencodePrompt,
} from "./run-opencode-prompt.server";

function summarizePrompt(prompt: string) {
	return prompt.replace(/\s+/g, " ").trim().slice(0, 140) || "Builder prompt";
}

function normalizeWorkspacePath(filePath: string) {
	return filePath.replace(/\\/g, "/").replace(/^\.\//, "");
}

function buildRunRecord(input: {
	answer: string;
	changedFiles: string[];
	errorMessage?: string | null;
	experienceId: string;
	fileName: string;
	mode: "edit" | "fix";
	moduleId: ExperienceBuilderModuleId;
	optimizedPrompt: string;
	rawPrompt: string;
	restorePointId: string | null;
	validation: BuilderValidationResult;
}): BuilderRunRecord {
	return {
		answer: input.answer,
		changedFiles: input.changedFiles,
		createdAt: new Date().toISOString(),
		errorMessage: input.errorMessage ?? null,
		experienceId: input.experienceId,
		fileName: input.fileName,
		guardLimit: null,
		mode: input.mode,
		moduleId: input.moduleId,
		optimizedPrompt: input.optimizedPrompt,
		rawPrompt: input.rawPrompt,
		restorePointId: input.restorePointId,
		retryCount: 0,
		sessionId: null,
		status: input.validation.ok && !input.errorMessage ? "success" : "failed",
		validation: input.validation,
	};
}

function buildBuilderEditContext(input: {
	moduleId: ExperienceBuilderModuleId;
}) {
	const module = getExperienceBuilderModuleDefinition(input.moduleId);

	return [
		`- Module: ${module.title}`,
		`- File: ${module.fileName}`,
		`- Responsibility: ${module.description}`,
		...module.rules.map((rule) => `- ${rule}`),
		"- Use the file snapshot below as the current source of truth.",
		"- Keep the change small and local to this file.",
		"- Keep imports, exports, public contracts, and TypeScript validity intact unless the request explicitly changes them.",
		"- Do not search for other files or widen the scope.",
	];
}

async function restoreBuilderSourceSnapshot(input: {
	currentSource: Awaited<ReturnType<typeof readExperienceBuilderModuleSource>>;
	experienceId: string;
}): Promise<string> {
	const filePath = await resolveExperienceFilePath(
		input.experienceId,
		input.currentSource.fileName,
	);
	await writeFile(filePath, input.currentSource.content, "utf8");
	return normalizeWorkspacePath(filePath);
}

async function rollbackInvalidBuilderEdit(input: {
	currentSource: Awaited<ReturnType<typeof readExperienceBuilderModuleSource>>;
	experienceId: string;
	result: Awaited<ReturnType<typeof editExperienceFileWithOpencode>>;
}) {
	if (input.result.messageId) {
		try {
			await revertOpencodePromptResult({
				messageId: input.result.messageId,
				sessionId: input.result.sessionId,
			});

			return {
				command: "opencode revert",
				ok: true,
				output: `Reverted failed edit for ${input.currentSource.fileName} via OpenCode session history.`,
			};
		} catch (error) {
			const restoredPath = await restoreBuilderSourceSnapshot({
				currentSource: input.currentSource,
				experienceId: input.experienceId,
			});

			return {
				command: "snapshot restore",
				ok: true,
				output:
					error instanceof Error
						? `OpenCode revert failed (${error.message}). Restored ${restoredPath} from the pre-run snapshot instead.`
						: `OpenCode revert failed. Restored ${restoredPath} from the pre-run snapshot instead.`,
			};
		}
	}

	const restoredPath = await restoreBuilderSourceSnapshot({
		currentSource: input.currentSource,
		experienceId: input.experienceId,
	});

	return {
		command: "snapshot restore",
		ok: true,
		output: `Restored ${restoredPath} from the pre-run snapshot.`,
	};
}

function buildFailedValidationMessage(validation: BuilderValidationResult) {
	const failedCommands = validation.steps
		.filter((step) => !step.ok)
		.map((step) => step.command);

	return failedCommands.length > 0
		? `Validation failed (${failedCommands.join(", ")}). The edit was rolled back.`
		: "Validation failed. The edit was rolled back.";
}

function appendValidationStep(
	validation: BuilderValidationResult,
	step: BuilderValidationResult["steps"][number],
): BuilderValidationResult {
	return {
		ok: false,
		steps: [...validation.steps, step],
	};
}

async function buildFailureRecord(input: {
	currentSource: Awaited<ReturnType<typeof readExperienceBuilderModuleSource>>;
	experienceId: string;
	mode: "edit" | "fix";
	moduleId: ExperienceBuilderModuleId;
	optimizedPrompt: string;
	rawPrompt: string;
	restorePointId: string | null;
	result: Awaited<ReturnType<typeof editExperienceFileWithOpencode>>;
	validation: BuilderValidationResult;
	failureMessages: string[];
}) {
	const rollbackStep = await rollbackInvalidBuilderEdit({
		currentSource: input.currentSource,
		experienceId: input.experienceId,
		result: input.result,
	});
	const validation = appendValidationStep(input.validation, rollbackStep);

	return buildRunRecord({
		answer: input.result.answer,
		changedFiles: input.result.changedFiles.map(normalizeWorkspacePath),
		errorMessage: input.failureMessages.join(" "),
		experienceId: input.experienceId,
		fileName: input.currentSource.fileName,
		mode: input.mode,
		moduleId: input.moduleId,
		optimizedPrompt: input.optimizedPrompt,
		rawPrompt: input.rawPrompt,
		restorePointId: input.restorePointId,
		validation,
	});
}

async function finalizeBuilderRun(input: {
	currentSource: Awaited<ReturnType<typeof readExperienceBuilderModuleSource>>;
	experienceId: string;
	mode: "edit" | "fix";
	moduleId: ExperienceBuilderModuleId;
	optimizedPrompt: string;
	rawPrompt: string;
	restorePointId: string | null;
	result: Awaited<ReturnType<typeof editExperienceFileWithOpencode>>;
	validationMode: Awaited<ReturnType<typeof readOpencodeSettings>>["builder"]["validationMode"];
}) {
	const changedFiles = input.result.changedFiles.map(normalizeWorkspacePath);
	const unauthorizedFiles = changedFiles.filter(
		(filePath) => filePath !== input.result.targetFilePath,
	);
	const targetFileChanged =
		input.result.beforeSource.revision !== input.result.afterSource.revision;
	let validation = await runBuilderValidation(input.validationMode);
	const failureMessages: string[] = [];

	if (unauthorizedFiles.length > 0) {
		const scopeError = `OpenCode edited files outside the allowed scope: ${unauthorizedFiles.join(", ")}.`;
		failureMessages.push(`${scopeError} The edit was rolled back.`);
		validation = {
			ok: false,
			steps: [
				{
					command: "scope-check",
					ok: false,
					output: scopeError,
				},
				...validation.steps,
			],
		};
	}

	if (!targetFileChanged) {
		const scopeError = "OpenCode completed without editing the selected file.";
		failureMessages.push(scopeError);
		validation = {
			ok: false,
			steps: [
				{
					command: "scope-check",
					ok: false,
					output: scopeError,
				},
				...validation.steps,
			],
		};
	}

	if (!validation.ok) {
		failureMessages.push(buildFailedValidationMessage(validation));
	}

	if (failureMessages.length > 0) {
		const record = await buildFailureRecord({
			currentSource: input.currentSource,
			experienceId: input.experienceId,
			mode: input.mode,
			moduleId: input.moduleId,
			optimizedPrompt: input.optimizedPrompt,
			rawPrompt: input.rawPrompt,
			restorePointId: input.restorePointId,
			result: input.result,
			validation,
			failureMessages,
		});

		await writeBuilderRunRecord(record);
		return record;
	}

	const record = buildRunRecord({
		answer: input.result.answer,
		changedFiles,
		errorMessage: null,
		experienceId: input.experienceId,
		fileName: input.currentSource.fileName,
		mode: input.mode,
		moduleId: input.moduleId,
		optimizedPrompt: input.optimizedPrompt,
		rawPrompt: input.rawPrompt,
		restorePointId: input.restorePointId,
		validation,
	});

	await writeBuilderRunRecord(record);
	return record;
}

export async function improveBuilderPrompt(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
	rawPrompt: string;
}) {
	const module = getExperienceBuilderModuleDefinition(input.moduleId);
	const template = await readBuilderPromptTemplate("improvePrompt");
	const prompt = [
		template,
		"",
		"Capability context:",
		`- Capability: ${module.title}`,
		`- File: ${module.fileName}`,
		`- Visibility: ${module.builderVisibility}`,
		`- Responsibility: ${module.description}`,
		...module.rules.map((rule) => `- Rule: ${rule}`),
		"",
		"Raw request:",
		input.rawPrompt.trim(),
	].join("\n");

	const result = await runOpencodePrompt(`Improve ${module.title} prompt`, prompt);

	if (result.changedFiles.length > 0) {
		throw new Error("Prompt improvement must not edit files.");
	}

	return result.answer.trim();
}

async function executeBuilderRun(input: {
	experienceId: string;
	mode: "edit" | "fix";
	moduleId: ExperienceBuilderModuleId;
	optimizedPrompt: string;
	rawPrompt: string;
}) {
	const settings = await readOpencodeSettings();
	const currentSource = await readExperienceBuilderModuleSource({
		experienceId: input.experienceId,
		moduleId: input.moduleId,
	});

	return withBuilderRunLock(
		{
			experienceId: input.experienceId,
			moduleId: input.moduleId,
		},
		async () => {
			const restorePoint = settings.builder.autoCheckpoint
				? await createBuilderRestorePoint({
						content: currentSource.content,
						experienceId: input.experienceId,
						fileName: currentSource.fileName,
						moduleId: input.moduleId,
						promptSummary: summarizePrompt(input.optimizedPrompt),
					})
				: null;
			let sessionId: string | null = null;

			try {
				const result = await editExperienceFileWithOpencode({
					contextLines: buildBuilderEditContext({
						moduleId: input.moduleId,
					}),
					currentSource,
					experienceId: input.experienceId,
					fileName: currentSource.fileName,
					keepSession: true,
					prompt: input.optimizedPrompt,
					title: `${input.mode === "fix" ? "Repair" : "Edit"} ${currentSource.fileName}`,
				});
				sessionId = result.sessionId;
				const record = await finalizeBuilderRun({
					currentSource,
					experienceId: input.experienceId,
					mode: input.mode,
					moduleId: input.moduleId,
					optimizedPrompt: input.optimizedPrompt,
					rawPrompt: input.rawPrompt,
					restorePointId: restorePoint?.id ?? null,
					result,
					validationMode: settings.builder.validationMode,
				});

				return {
					record,
					restorePoint,
				};
			} catch (error) {
				const message = error instanceof Error ? error.message : "Builder run failed.";
				const record = buildRunRecord({
					answer: "",
					changedFiles: [],
					errorMessage: message,
					experienceId: input.experienceId,
					fileName: currentSource.fileName,
					mode: input.mode,
					moduleId: input.moduleId,
					optimizedPrompt: input.optimizedPrompt,
					rawPrompt: input.rawPrompt,
					restorePointId: restorePoint?.id ?? null,
					validation: {
						ok: false,
						steps: [
							{
								command: "opencode",
								ok: false,
								output: message,
							},
						],
					},
				});

				await writeBuilderRunRecord(record);
				throw error;
			} finally {
				if (sessionId) {
					await deleteOpencodeSession(sessionId);
				}
			}
		},
	);
}

export async function runBuilderEdit(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
	prompt: string;
}) {
	return executeBuilderRun({
		experienceId: input.experienceId,
		mode: "edit",
		moduleId: input.moduleId,
		optimizedPrompt: input.prompt,
		rawPrompt: input.prompt,
	});
}

export async function runBuilderFix(input: {
	experienceId: string;
	moduleId: ExperienceBuilderModuleId;
}) {
	const lastRun = await readBuilderRunRecord({
		experienceId: input.experienceId,
		moduleId: input.moduleId,
	});

	if (!lastRun) {
		throw new Error("No previous builder run is available for a fix attempt.");
	}

	const validationSummary = lastRun.validation.steps
		.map((step) => `${step.command}: ${step.ok ? "ok" : "failed"}\n${step.output}`.trim())
		.join("\n\n");
	const fixPrompt = [
		"Repair the last builder edit for this same file.",
		"",
		"Original request:",
		lastRun.optimizedPrompt,
		"",
		"Validation output:",
		validationSummary || "No validation output was captured.",
	].join("\n");

	return executeBuilderRun({
		experienceId: input.experienceId,
		mode: "fix",
		moduleId: input.moduleId,
		optimizedPrompt: fixPrompt,
		rawPrompt: lastRun.rawPrompt,
	});
}
