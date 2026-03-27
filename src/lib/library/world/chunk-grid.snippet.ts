import type { LibrarySnippet } from "../types";

interface ChunkGridExample {
	gridSize: number;
	chunkSize: number;
	updateTrigger: "player-distance";
}

export const chunkGridSnippet: LibrarySnippet<ChunkGridExample> = {
	meta: {
		id: "chunk-grid-world",
		title: "Chunk Grid",
		type: "world",
		summary: "Minimal chunked world layout keyed by player position.",
		tags: ["world", "chunking", "streaming"],
	},
	example: {
		gridSize: 3,
		chunkSize: 64,
		updateTrigger: "player-distance",
	},
};
