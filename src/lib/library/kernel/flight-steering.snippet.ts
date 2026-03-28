import type { LibrarySnippet } from "../types";

interface FlightSteeringExample {
	input: "pitch-roll-speed";
	output: "forward-velocity";
	smoothing: number;
}

export const flightSteeringSnippet: LibrarySnippet<FlightSteeringExample> = {
	meta: {
		id: "flight-steering-kernel",
		title: "Flight Steering",
		type: "kernel",
		summary: "Hidden locomotion helper for a flight-style camera rig.",
		tags: ["kernel", "flight", "orientation"],
	},
	example: {
		input: "pitch-roll-speed",
		output: "forward-velocity",
		smoothing: 0.14,
	},
};
