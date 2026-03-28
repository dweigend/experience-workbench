import type { LibrarySnippet } from "../types";

interface WindBedExample {
	reactiveParameter: "speed";
	source: "loop";
}

export const windBedSnippet: LibrarySnippet<WindBedExample> = {
	meta: {
		id: "wind-bed-sounds",
		title: "Wind Bed",
		type: "sounds",
		summary: "Ambient wind loop driven by the current flight speed.",
		tags: ["sounds", "ambient", "reactive"],
	},
	example: {
		reactiveParameter: "speed",
		source: "loop",
	},
};
