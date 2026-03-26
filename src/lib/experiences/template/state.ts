import type * as THREE from "three";
import type { FlightPlayer } from "$lib/three/player";
import { TerrainManager } from "$lib/three/terrain/manager";
import type { ExperienceState } from "../types";

export interface TemplateRuntimeConfig {
  baseSpeed: number;
  lerpAlpha: number;
  rollYawMultiplier: number;
  terrainAmplitude: number;
  terrainFrequency: number;
}

export interface TemplateState extends ExperienceState {
  player: FlightPlayer;
  camera: THREE.PerspectiveCamera;
  terrain: TerrainManager;
  runtime: TemplateRuntimeConfig;
  skyMesh: THREE.Mesh;
}
