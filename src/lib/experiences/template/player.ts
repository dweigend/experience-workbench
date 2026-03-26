// Responsibility:
// Create and update the flight player only.
// Do not add terrain generation, sky, fog, shaders, or post-processing logic here.

import { FlightPlayer } from "$lib/three/player";
import { getHeight } from "$lib/three/terrain/heightmap";
import type { ExperienceState } from "../types";
import type { TemplateState } from "./state";

const TEMPLATE_PLAYER_CAMERA = {
  fov: 75,
  near: 0.1,
  far: 1200,
} as const;

const TEMPLATE_PLAYER_SPAWN = {
  x: 0,
  y: 28,
  z: 0,
} as const;

const TEMPLATE_TERRAIN_NOISE = {
  octaves: 4,
  persistence: 0.5,
} as const;

export function createTemplatePlayer(
  runtimeConfig: TemplateState["runtime"],
): FlightPlayer {
  return new FlightPlayer({
    fov: TEMPLATE_PLAYER_CAMERA.fov,
    near: TEMPLATE_PLAYER_CAMERA.near,
    far: TEMPLATE_PLAYER_CAMERA.far,
    spawnPosition: TEMPLATE_PLAYER_SPAWN,
    baseSpeed: runtimeConfig.baseSpeed,
    terrainSlowdown: 0.72,
    getTerrainHeight: (worldX, worldZ) =>
      getHeight(worldX, worldZ, {
        octaves: TEMPLATE_TERRAIN_NOISE.octaves,
        amplitude: runtimeConfig.terrainAmplitude,
        frequency: runtimeConfig.terrainFrequency,
        persistence: TEMPLATE_TERRAIN_NOISE.persistence,
      }),
  });
}

export function createInitialPlayerState(flightPlayer: FlightPlayer) {
  return {
    player: flightPlayer,
    camera: flightPlayer.camera,
  };
}

export function updatePlayer(
  orientation: { pitch: number; roll: number },
  speed: { accelerate: boolean; brake: boolean },
  experienceState: ExperienceState,
  _delta: number,
): void {
  const templateState = experienceState as TemplateState;

  // Forward orientation exactly once per frame. Keep the input mapping simple.
  templateState.player.updateOrientation({
    type: "orientation",
    pitch: orientation.pitch,
    roll: orientation.roll,
    timestamp: 0,
  });

  if (speed.accelerate) {
    templateState.player.updateSpeed({
      type: "speed",
      action: "accelerate",
      active: true,
      timestamp: 0,
    });
  } else if (speed.brake) {
    templateState.player.updateSpeed({
      type: "speed",
      action: "brake",
      active: true,
      timestamp: 0,
    });
  } else {
    templateState.player.updateSpeed({
      type: "speed",
      action: "accelerate",
      active: false,
      timestamp: 0,
    });
    templateState.player.updateSpeed({
      type: "speed",
      action: "brake",
      active: false,
      timestamp: 0,
    });
  }
}
