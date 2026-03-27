import type { LibrarySnippet } from "../types";

interface TriggerVolumeExample {
	shape: "box";
	response: "once";
}

export const triggerVolumeSnippet: LibrarySnippet<TriggerVolumeExample> = {
	meta: {
		id: "trigger-volume-interactions",
		title: "Trigger Volume",
		type: "interactions",
		summary: "Simple trigger zone with single-fire behavior.",
		tags: ["interactions", "trigger", "events"],
	},
	example: {
		shape: "box",
		response: "once",
	},
};
