// Responsibility:
// Own atmosphere-only runtime objects such as the sky dome.
// Do not move terrain generation, player setup, or parameter routing into this file.

import * as THREE from "three";
import type { SetupContext } from "../types";
import type { TemplateState } from "./state";

const SKY_DOME_RADIUS = 1200;
const SKY_DOME_COLOR = "#79b8ff";

function createSkyDome(): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.SphereGeometry(SKY_DOME_RADIUS, 32, 24),
    new THREE.MeshBasicMaterial({
      color: SKY_DOME_COLOR,
      side: THREE.BackSide,
    }),
  );
}

export function createEnvironment(setupContext: SetupContext) {
  const skyMesh = createSkyDome();

  setupContext.scene.add(skyMesh);

  return { skyMesh };
}

export function updateEnvironment(
  templateState: TemplateState,
  _elapsedSeconds: number,
): void {
  // Keep the sky centered on the player so it always feels infinitely far away.
  templateState.skyMesh.position.copy(templateState.player.rig.position);
}

export function disposeEnvironment(
  templateState: TemplateState,
  scene: THREE.Scene,
): void {
  scene.remove(templateState.skyMesh);
  templateState.skyMesh.geometry.dispose();

  if (templateState.skyMesh.material instanceof THREE.Material) {
    templateState.skyMesh.material.dispose();
  }
}
