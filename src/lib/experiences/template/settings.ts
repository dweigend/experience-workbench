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
    case "moveSpeed":
      s.moveSpeed = value as number;
      break;

    case "worldRotationSpeed":
      s.worldRotationSpeed = value as number;
      break;

    case "worldScale":
      s.worldScale = value as number;
      s.worldRoot.scale.setScalar(s.worldScale);
      break;

    case "skyDrift":
      s.skyDrift = value as number;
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
