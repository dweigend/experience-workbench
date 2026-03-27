import type { LibrarySnippet } from "../types";

interface PhaseSequenceExample {
	phases: string[];
	transition: "time";
}

export const phaseSequenceSnippet: LibrarySnippet<PhaseSequenceExample> = {
	meta: {
		id: "phase-sequence-timeline",
		title: "Phase Sequence",
		type: "timeline",
		summary: "Tiny staged flow for intro, cruise, and finale sections.",
		tags: ["timeline", "sequencing", "phases"],
	},
	example: {
		phases: ["intro", "cruise", "finale"],
		transition: "time",
	},
};
