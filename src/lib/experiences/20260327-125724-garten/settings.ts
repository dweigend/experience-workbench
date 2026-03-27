// Responsibility:
// Map parameter ids to focused runtime updates.
// Keep this file as a router layer; push real world/environment logic into their own files.

import * as THREE from "three";
import type { ExperienceState } from "../types";
import type { TemplateState } from "./state";

function findSunLight(scene: THREE.Scene): THREE.DirectionalLight | undefined {
  return scene.children.find(
    (child): child is THREE.DirectionalLight =>
      child instanceof THREE.DirectionalLight,
  );
}

function findAmbientLight(scene: THREE.Scene): THREE.AmbientLight | undefined {
  return scene.children.find(
    (child): child is THREE.AmbientLight => child instanceof THREE.AmbientLight,
  );
}

function rebuildTerrain(templateState: TemplateState): void {
  templateState.terrain.rebuildAllChunks();
  templateState.terrain.update(templateState.player.rig.position);
  templateState.syncGroundMaterial();
}

export function applySettings(
  parameterId: string,
  value: number | boolean | string,
  experienceState: ExperienceState,
  scene: THREE.Scene,
): void {
  const templateState = experienceState as TemplateState;
  const sunLight = findSunLight(scene);
  const ambientLight = findAmbientLight(scene);

  switch (parameterId) {
    case "baseSpeed":
      templateState.runtime.baseSpeed = value as number;
      templateState.player.baseSpeed = value as number;
      break;

    case "lerpAlpha":
      templateState.runtime.lerpAlpha = value as number;
      templateState.player.lerpAlpha = value as number;
      break;

    case "rollYawMultiplier":
      templateState.runtime.rollYawMultiplier = value as number;
      templateState.player.rollYawMultiplier = value as number;
      break;

    case "terrainAmplitude":
      templateState.runtime.terrainAmplitude = value as number;
      rebuildTerrain(templateState);
      break;

    case "terrainFrequency":
      templateState.runtime.terrainFrequency = value as number;
      rebuildTerrain(templateState);
      break;

    case "fogFar":
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.far = value as number;
      }
      break;

    case "ambientIntensity":
      if (ambientLight) {
        ambientLight.intensity = value as number;
      }
      break;

    case "sunIntensity":
      if (sunLight) {
        sunLight.intensity = value as number;
      }
      break;

    case "skyTint":
      if (templateState.skyMesh.material instanceof THREE.MeshBasicMaterial) {
        templateState.skyMesh.material.color.set(value as string);
      }
      break;

    default:
      break;
  }
}
