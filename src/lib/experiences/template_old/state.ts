// Responsibility:
// Describe the runtime state owned by the template experience.
// Keep this file limited to types and state-shape hints for other agents.

import type * as THREE from "three";
import type { FlightPlayer } from "$lib/three/player";
import { TerrainManager } from "$lib/three/terrain/manager";
import type { ExperienceState } from "../types";

// Runtime tuning values that settings.ts is allowed to mutate.
export interface TemplateRuntimeConfig {
  baseSpeed: number;
  lerpAlpha: number;
  rollYawMultiplier: number;
  terrainAmplitude: number;
  terrainFrequency: number;
}

// Full mutable runtime state returned from manifest.setup().
export interface TemplateState extends ExperienceState {
  player: FlightPlayer;
  camera: THREE.PerspectiveCamera;
  terrain: TerrainManager;
  groundMaterial: THREE.Material;
  runtime: TemplateRuntimeConfig;
  syncGroundMaterial: () => void;
  skyMesh: THREE.Mesh;
}
