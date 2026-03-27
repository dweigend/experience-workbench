import type { LibrarySnippet } from "../types";

interface SpringChainExample {
	bodyCount: number;
	solver: "verlet";
}

export const springChainSnippet: LibrarySnippet<SpringChainExample> = {
	meta: {
		id: "spring-chain-physics",
		title: "Spring Chain",
		type: "physics",
		summary: "Compact secondary motion pattern for trailing motion.",
		tags: ["physics", "spring", "secondary-motion"],
	},
	example: {
		bodyCount: 8,
		solver: "verlet",
	},
};
