import type { LibrarySnippet } from "../types";

interface PatrolAgentExample {
	motion: "looped-waypoints";
	reaction: "player-proximity";
}

export const patrolAgentSnippet: LibrarySnippet<PatrolAgentExample> = {
	meta: {
		id: "patrol-agent",
		title: "Patrol Agent",
		type: "agents",
		summary: "Small autonomous actor pattern with waypoint patrol logic.",
		tags: ["agents", "npc", "waypoints"],
	},
	example: {
		motion: "looped-waypoints",
		reaction: "player-proximity",
	},
};
