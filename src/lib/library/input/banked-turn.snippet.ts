import type { LibrarySnippet } from "../types";

interface BankedTurnExample {
	source: "orientation";
	modifier: "speed";
}

export const bankedTurnSnippet: LibrarySnippet<BankedTurnExample> = {
	meta: {
		id: "banked-turn-input",
		title: "Banked Turn Input",
		type: "input",
		summary: "Maps roll input to banking with a speed-aware multiplier.",
		tags: ["input", "orientation", "flight"],
	},
	example: {
		source: "orientation",
		modifier: "speed",
	},
};
