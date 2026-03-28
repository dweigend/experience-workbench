// Responsibility:
// Build and update the terrain, chunk streaming, and ground material application.
// Do not move player input, sky setup, or scene-wide lighting logic into this file.

import * as THREE from "three";
import { TerrainManager } from "$lib/three/terrain/manager";
import type { SetupContext } from "../types";
import type { TemplateState } from "./state";
import {
  applyCheckerGroundMaterial,
  createCheckerGroundMaterial,
} from "./shaders";

const TEMPLATE_TERRAIN_COLORS = {
  grass: 0x4fa24f,
  yellow: 0x5aad55,
  orange: 0x63b55d,
  rock: 0x6ec16a,
  snow: 0x8ed08b,
  bands: [8, 18, 28, 42] as [number, number, number, number],
};

const TEMPLATE_TERRAIN_HEIGHTMAP = {
  octaves: 4,
  amplitude: 18,
  frequency: 0.0035,
  persistence: 0.5,
} as const;

const TEMPLATE_WORLD_RUNTIME = {
  baseSpeed: 18,
  lerpAlpha: 0.14,
  rollYawMultiplier: 1.5,
  terrainAmplitude: TEMPLATE_TERRAIN_HEIGHTMAP.amplitude,
  terrainFrequency: TEMPLATE_TERRAIN_HEIGHTMAP.frequency,
} as const;

export async function createWorld(setupContext: SetupContext) {
  const terrainManager = new TerrainManager({
    chunkSize: 128,
    maxPool: 24,
    getHeightmapConfig: () => ({
      octaves: TEMPLATE_TERRAIN_HEIGHTMAP.octaves,
      amplitude: TEMPLATE_TERRAIN_HEIGHTMAP.amplitude,
      frequency: TEMPLATE_TERRAIN_HEIGHTMAP.frequency,
      persistence: TEMPLATE_TERRAIN_HEIGHTMAP.persistence,
    }),
    getRuntimeConfig: () => ({
      viewRadius: 2,
      treeDensity: 0,
      ringCountPerChunk: 0,
    }),
    decorationsConfig: {
      treesPerChunk: 0,
      rocksPerChunk: 0,
    },
    geometryConfig: {
      segments: 32,
      colors: TEMPLATE_TERRAIN_COLORS,
    },
  });

  setupContext.scene.add(terrainManager.group);
  setupContext.scene.add(terrainManager.ringGroup);

  const checkerGroundMaterial = await createCheckerGroundMaterial(
    setupContext.renderer,
  );

  const syncGroundMaterial = () => {
    applyCheckerGroundMaterial(terrainManager.group, checkerGroundMaterial);
  };

  return {
    groundMaterial: checkerGroundMaterial,
    terrain: terrainManager,
    runtime: {
      baseSpeed: TEMPLATE_WORLD_RUNTIME.baseSpeed,
      lerpAlpha: TEMPLATE_WORLD_RUNTIME.lerpAlpha,
      rollYawMultiplier: TEMPLATE_WORLD_RUNTIME.rollYawMultiplier,
      terrainAmplitude: TEMPLATE_WORLD_RUNTIME.terrainAmplitude,
      terrainFrequency: TEMPLATE_WORLD_RUNTIME.terrainFrequency,
    },
    syncGroundMaterial,
  };
}

export function updateWorld(
  templateState: TemplateState,
  deltaSeconds: number,
): void {
  templateState.player.tick(deltaSeconds);
  templateState.terrain.update(templateState.player.rig.position);
  templateState.syncGroundMaterial();
}

export function disposeWorld(
  templateState: TemplateState,
  scene: THREE.Scene,
): void {
  templateState.terrain.dispose();
  scene.remove(templateState.terrain.group);
  scene.remove(templateState.terrain.ringGroup);
  scene.remove(templateState.player.rig);
  templateState.groundMaterial.dispose();
}
