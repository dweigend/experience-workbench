import type { LibrarySnippet } from "../types";

interface HudPanelExample {
	placement: "top-left";
	dataFeeds: string[];
}

export const hudPanelSnippet: LibrarySnippet<HudPanelExample> = {
	meta: {
		id: "hud-panel-ui",
		title: "HUD Panel",
		type: "ui",
		summary: "Small overlay block for speed, altitude, or status readouts.",
		tags: ["ui", "hud", "overlay"],
	},
	example: {
		placement: "top-left",
		dataFeeds: ["speed", "altitude"],
	},
};
