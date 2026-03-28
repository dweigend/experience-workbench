import { spawn } from "node:child_process";

import type { BuilderValidationResult, BuilderValidationStep } from "./builder-v1-runs.server";
import type { BuilderValidationMode } from "./opencode-settings-store.server";

function runCommand(command: string, args: string[]): Promise<BuilderValidationStep> {
	return new Promise((resolve) => {
		const child = spawn(command, args, {
			cwd: process.cwd(),
			env: process.env,
			stdio: ["ignore", "pipe", "pipe"],
		});

		let stdout = "";
		let stderr = "";

		child.stdout.on("data", (chunk) => {
			stdout += String(chunk);
		});
		child.stderr.on("data", (chunk) => {
			stderr += String(chunk);
		});
		child.on("close", (code) => {
			resolve({
				command: [command, ...args].join(" "),
				ok: code === 0,
				output: `${stdout}${stderr}`.trim(),
			});
		});
		child.on("error", (error) => {
			resolve({
				command: [command, ...args].join(" "),
				ok: false,
				output: error.message,
			});
		});
	});
}

export async function runBuilderValidation(
	validationMode: BuilderValidationMode,
): Promise<BuilderValidationResult> {
	const steps = [await runCommand("bun", ["run", "check"])];

	if (steps[0].ok && validationMode === "check_and_build") {
		steps.push(await runCommand("bun", ["run", "build"]));
	}

	return {
		ok: steps.every((step) => step.ok),
		steps,
	};
}
