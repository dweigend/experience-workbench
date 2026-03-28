import type { LibrarySnippet } from "../types";

interface BloomStackExample {
	passes: string[];
	quality: "preview";
}

export const bloomStackSnippet: LibrarySnippet<BloomStackExample> = {
	meta: {
		id: "bloom-stack-effects",
		title: "Bloom Stack",
		type: "effects",
		summary: "Minimal effects chain for glow-oriented scenes.",
		tags: ["effects", "bloom", "preview"],
	},
	example: {
		passes: ["render", "bloom", "tone-map"],
		quality: "preview",
	},
};
