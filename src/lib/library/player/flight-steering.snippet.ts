import type { LibrarySnippet } from "../types";

interface FlightSteeringExample {
	input: "pitch-roll-speed";
	output: "forward-velocity";
	smoothing: number;
}

export const flightSteeringSnippet: LibrarySnippet<FlightSteeringExample> = {
	meta: {
		id: "flight-steering-player",
		title: "Flight Steering",
		type: "player",
		summary: "Simple banking flight pattern with smoothed orientation input.",
		tags: ["player", "flight", "orientation"],
	},
	example: {
		input: "pitch-roll-speed",
		output: "forward-velocity",
		smoothing: 0.14,
	},
};
