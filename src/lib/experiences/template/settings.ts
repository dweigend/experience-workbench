import * as THREE from "three";
import type { ExperienceState } from "../types";
import type { TemplateState } from "./state";

export function applySettings(
  id: string,
  value: number | boolean | string,
  state: ExperienceState,
  scene: THREE.Scene,
): void {
  const s = state as TemplateState;
  const sun = scene.children.find(
    (child): child is THREE.DirectionalLight =>
      child instanceof THREE.DirectionalLight,
  );

  switch (id) {
    case "baseSpeed":
      s.runtime.baseSpeed = value as number;
      s.player.baseSpeed = value as number;
      break;

    case "lerpAlpha":
      s.runtime.lerpAlpha = value as number;
      s.player.lerpAlpha = value as number;
      break;

    case "rollYawMultiplier":
      s.runtime.rollYawMultiplier = value as number;
      s.player.rollYawMultiplier = value as number;
      break;

    case "terrainAmplitude":
      s.runtime.terrainAmplitude = value as number;
      s.terrain.rebuildAllChunks();
      break;

    case "terrainFrequency":
      s.runtime.terrainFrequency = value as number;
      s.terrain.rebuildAllChunks();
      break;

    case "fogFar":
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.far = value as number;
      }
      break;

    case "ambientIntensity": {
      const ambient = scene.children.find(
        (child): child is THREE.AmbientLight =>
          child instanceof THREE.AmbientLight,
      );

      if (ambient) ambient.intensity = value as number;
      break;
    }

    case "sunIntensity":
      if (sun) sun.intensity = value as number;
      break;

    case "skyTint":
      if (s.skyMesh.material instanceof THREE.MeshBasicMaterial) {
        s.skyMesh.material.color.set(value as string);
      }
      break;

    default:
      break;
  }
}
