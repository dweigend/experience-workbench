import * as THREE from "three";
import type { SetupContext } from "../types";
import type { TemplateState } from "./state";

export function createEnvironment(ctx: SetupContext) {
  const skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1200, 32, 24),
    new THREE.MeshBasicMaterial({
      color: "#79b8ff",
      side: THREE.BackSide,
    }),
  );

  ctx.scene.add(skyMesh);

  return {
    skyMesh,
  };
}

export function updateEnvironment(
  state: TemplateState,
  _elapsed: number,
): void {
  state.skyMesh.position.copy(state.player.rig.position);
}

export function disposeEnvironment(
  state: TemplateState,
  scene: THREE.Scene,
): void {
  scene.remove(state.skyMesh);
  state.skyMesh.geometry.dispose();

  if (state.skyMesh.material instanceof THREE.Material) {
    state.skyMesh.material.dispose();
  }
}
