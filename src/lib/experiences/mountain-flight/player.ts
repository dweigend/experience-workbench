import { FlightPlayer } from "$lib/three/player";
import { getHeight } from "$lib/three/terrain/heightmap";
import type { ExperienceState } from "../types";
import { MOUNTAIN_FLIGHT, type MountainFlightRuntimeConfig } from "./config";
import type { MountainFlightState } from "./scene";

export function createMountainFlightPlayer(runtime: MountainFlightRuntimeConfig): FlightPlayer {
	return new FlightPlayer({
		fov: MOUNTAIN_FLIGHT.camera.fov,
		near: MOUNTAIN_FLIGHT.camera.near,
		far: MOUNTAIN_FLIGHT.camera.far,
		spawnPosition: MOUNTAIN_FLIGHT.flight.spawnPosition,
		baseSpeed: runtime.baseSpeed,
		terrainSlowdown: MOUNTAIN_FLIGHT.flight.terrainSlowdown,
		getTerrainHeight: (x, z) =>
			getHeight(x, z, {
				octaves: MOUNTAIN_FLIGHT.terrain.noise.octaves,
				amplitude: runtime.terrainAmplitude,
				frequency: runtime.terrainFrequency,
				persistence: MOUNTAIN_FLIGHT.terrain.noise.persistence,
			}),
	});
}

/**
 * Forward orientation + speed inputs to FlightPlayer.
 * Actual physics run in tick() via player.tick(delta).
 */
export function updatePlayer(
	orientation: { pitch: number; roll: number },
	speed: { accelerate: boolean; brake: boolean },
	state: ExperienceState,
	_delta: number, // unused — FlightPlayer.tick() handles its own delta internally
): void {
	const s = state as MountainFlightState;

	// timestamp: 0 — we pass the latest value each frame, so the timestamp
	// is irrelevant. FlightPlayer uses the value directly without interpolation.
	s.player.updateOrientation({
		type: "orientation",
		pitch: orientation.pitch,
		roll: orientation.roll,
		timestamp: 0,
	});

	if (speed.accelerate) {
		s.player.updateSpeed({
			type: "speed",
			action: "accelerate",
			active: true,
			timestamp: 0,
		});
	} else if (speed.brake) {
		s.player.updateSpeed({
			type: "speed",
			action: "brake",
			active: true,
			timestamp: 0,
		});
	} else {
		s.player.updateSpeed({
			type: "speed",
			action: "accelerate",
			active: false,
			timestamp: 0,
		});
		s.player.updateSpeed({
			type: "speed",
			action: "brake",
			active: false,
			timestamp: 0,
		});
	}
}
