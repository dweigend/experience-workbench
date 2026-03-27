import type { LibrarySnippet } from "../types";

interface BloomStackExample {
	passes: string[];
	quality: "preview";
}

export const bloomStackSnippet: LibrarySnippet<BloomStackExample> = {
	meta: {
		id: "bloom-stack-postfx",
		title: "Bloom Stack",
		type: "postfx",
		summary: "Minimal post-processing chain for glow-oriented scenes.",
		tags: ["postfx", "bloom", "preview"],
	},
	example: {
		passes: ["render", "bloom", "tone-map"],
		quality: "preview",
	},
};
