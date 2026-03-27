import type { LibrarySnippet } from "../types";

interface WindBedExample {
	source: "loop";
	reactiveParameter: "speed";
}

export const windBedSnippet: LibrarySnippet<WindBedExample> = {
	meta: {
		id: "wind-bed-audio",
		title: "Wind Bed",
		type: "audio",
		summary: "Ambient wind loop driven by the current flight speed.",
		tags: ["audio", "ambient", "reactive"],
	},
	example: {
		source: "loop",
		reactiveParameter: "speed",
	},
};
