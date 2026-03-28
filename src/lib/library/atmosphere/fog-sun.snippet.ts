import type { LibrarySnippet } from "../types";

interface FogSunExample {
	fogMode: "distance";
	lightRig: "ambient-plus-sun";
	supportsRuntimeUpdate: boolean;
}

export const fogSunSnippet: LibrarySnippet<FogSunExample> = {
	meta: {
		id: "fog-sun-atmosphere",
		title: "Fog and Sun Rig",
		type: "atmosphere",
		summary: "Small atmosphere preset with distance fog and a linked sun rig.",
		tags: ["atmosphere", "fog", "lights"],
	},
	example: {
		fogMode: "distance",
		lightRig: "ambient-plus-sun",
		supportsRuntimeUpdate: true,
	},
};
