import { FlightPlayer } from "$lib/three/player";
import { getHeight } from "$lib/three/terrain/heightmap";
import type { ExperienceState } from "../types";
import type { TemplateState } from "./state";

export function createTemplatePlayer(
  runtime: TemplateState["runtime"],
): FlightPlayer {
  return new FlightPlayer({
    fov: 75,
    near: 0.1,
    far: 1200,
    spawnPosition: { x: 0, y: 28, z: 0 },
    baseSpeed: runtime.baseSpeed,
    terrainSlowdown: 0.72,
    getTerrainHeight: (x, z) =>
      getHeight(x, z, {
        octaves: 4,
        amplitude: runtime.terrainAmplitude,
        frequency: runtime.terrainFrequency,
        persistence: 0.5,
      }),
  });
}

export function createInitialPlayerState(player: FlightPlayer) {
  return {
    player,
    camera: player.camera,
  };
}

export function updatePlayer(
  orientation: { pitch: number; roll: number },
  speed: { accelerate: boolean; brake: boolean },
  state: ExperienceState,
  _delta: number,
): void {
  const s = state as TemplateState;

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
