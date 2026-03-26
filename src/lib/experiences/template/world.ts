import * as THREE from "three";
import { TerrainManager } from "$lib/three/terrain/manager";
import type { SetupContext } from "../types";
import type { TemplateState } from "./state";
import {
  applyCheckerGroundMaterial,
  createCheckerGroundMaterial,
} from "./shaders";

export async function createWorld(ctx: SetupContext) {
  const terrain = new TerrainManager({
    chunkSize: 128,
    maxPool: 24,
    getHeightmapConfig: () => ({
      octaves: 4,
      amplitude: 18,
      frequency: 0.0035,
      persistence: 0.5,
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
      colors: {
        grass: 0x4fa24f,
        yellow: 0x5aad55,
        orange: 0x63b55d,
        rock: 0x6ec16a,
        snow: 0x8ed08b,
        bands: [8, 18, 28, 42],
      },
    },
  });
  ctx.scene.add(terrain.group);
  ctx.scene.add(terrain.ringGroup);
  const groundMaterial = await createCheckerGroundMaterial(ctx.renderer);
  const syncGroundMaterial = () => {
    applyCheckerGroundMaterial(terrain.group, groundMaterial);
  };

  return {
    groundMaterial,
    terrain,
    runtime: {
      baseSpeed: 18,
      lerpAlpha: 0.14,
      rollYawMultiplier: 1.5,
      terrainAmplitude: 18,
      terrainFrequency: 0.0035,
    },
    syncGroundMaterial,
  };
}

export function updateWorld(state: TemplateState, delta: number): void {
  state.player.tick(delta);
  state.terrain.update(state.player.rig.position);
  state.syncGroundMaterial();
}

export function disposeWorld(state: TemplateState, scene: THREE.Scene): void {
  state.terrain.dispose();
  scene.remove(state.terrain.group);
  scene.remove(state.terrain.ringGroup);
  scene.remove(state.player.rig);
  state.groundMaterial.dispose();
}
