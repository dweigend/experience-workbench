import type { LibrarySnippet } from "../types";

interface FogSunExample {
	fogMode: "exp2";
	lightRig: "ambient-plus-sun";
	supportsRuntimeUpdate: boolean;
}

export const fogSunSnippet: LibrarySnippet<FogSunExample> = {
	meta: {
		id: "fog-sun-environment",
		title: "Fog and Sun Rig",
		type: "environment",
		summary: "Small atmosphere preset with fog and a single directional sun.",
		tags: ["environment", "fog", "lighting"],
	},
	example: {
		fogMode: "exp2",
		lightRig: "ambient-plus-sun",
		supportsRuntimeUpdate: true,
	},
};
