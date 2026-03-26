import type * as THREE from "three";
import type { ExperienceState } from "../types";
import type { TemplateState } from "./state";

export function createInitialPlayerState(camera: THREE.PerspectiveCamera) {
  return {
    camera,
    moveSpeed: 6,
  };
}

export function updatePlayer(
  orientation: { pitch: number; roll: number },
  _speed: { accelerate: boolean; brake: boolean },
  state: ExperienceState,
  delta: number,
): void {
  const s = state as TemplateState;
  const moveZ = -orientation.pitch * s.moveSpeed * delta;
  const moveX = orientation.roll * s.moveSpeed * delta;

  s.camera.position.x += moveX;
  s.camera.position.z += moveZ;
}
