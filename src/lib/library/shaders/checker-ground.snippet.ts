import type { LibrarySnippet } from "../types";

interface CheckerGroundShaderExample {
	pattern: "world-space-checker";
	fallback: "webgl-neighbor";
	tslImports: string[];
}

export const checkerGroundShaderSnippet: LibrarySnippet<CheckerGroundShaderExample> = {
	meta: {
		id: "checker-ground-shader",
		title: "Checker Ground Shader",
		type: "shaders",
		summary: "TSL-first material pattern with an explicit fallback hook.",
		tags: ["tsl", "material", "fallback"],
	},
	example: {
		pattern: "world-space-checker",
		fallback: "webgl-neighbor",
		tslImports: ["checker", "float", "mix", "positionWorld", "vec3"],
	},
};
