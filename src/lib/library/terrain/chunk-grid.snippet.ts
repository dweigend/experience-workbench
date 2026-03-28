import type { LibrarySnippet } from "../types";

interface ChunkGridExample {
	chunkSize: number;
	gridSize: number;
	updateTrigger: "camera-distance";
}

export const chunkGridSnippet: LibrarySnippet<ChunkGridExample> = {
	meta: {
		id: "chunk-grid-terrain",
		title: "Chunk Grid",
		type: "terrain",
		summary: "Minimal terrain chunk layout keyed by the active camera or player.",
		tags: ["terrain", "chunking", "streaming"],
	},
	example: {
		chunkSize: 64,
		gridSize: 3,
		updateTrigger: "camera-distance",
	},
};
