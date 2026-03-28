import type { LibrarySnippet } from "../types";

interface CheckerGroundMaterialExample {
	fallback: "webgl-neighbor";
	pattern: "world-space-checker";
	tslImports: string[];
}

export const checkerGroundMaterialSnippet: LibrarySnippet<CheckerGroundMaterialExample> = {
	meta: {
		id: "checker-ground-material",
		title: "Checker Ground Material",
		type: "materials",
		summary: "TSL-first ground material pattern with a fallback update hook.",
		tags: ["materials", "tsl", "fallback"],
	},
	example: {
		fallback: "webgl-neighbor",
		pattern: "world-space-checker",
		tslImports: ["checker", "float", "mix", "positionWorld", "vec3"],
	},
};
