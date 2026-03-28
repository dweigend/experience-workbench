// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own the terrain layer of the fresh-start experience template.
//
// This file is the primary visible editing surface for terrain form, terrain
// controls, and terrain-runtime composition. It wires a reusable terrain block
// from the shared library into this template, but it does not own sky,
// atmosphere, lights, audio, or post-processing. Terrain-specific defaults and
// controls stay here so the file reads like one focused terrain module.
//
// Owns:
// - terrain controls
// - terrain runtime manager
// - terrain material target registration
//
// Must not own:
// - sky, fog, lights, audio, post-processing
// - generic reusable terrain implementation

// Imports

import * as THREE from "three";

import { TerrainManager } from "$lib/library/runtime/world/terrain-manager";

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  readTemplateNumber,
  type TemplateState,
} from "./state";

// Constants

const TERRAIN_DEFAULT_HEIGHT = 18;
const TERRAIN_DEFAULT_FREQUENCY = 0.0035;
const TERRAIN_HEIGHTMAP_OCTAVES = 4;
const TERRAIN_HEIGHTMAP_PERSISTENCE = 0.5;
const TERRAIN_CHUNK_SIZE = 128;
const TERRAIN_SEGMENT_COUNT = 48;
const TERRAIN_COLOR_BANDS = {
  bands: [8, 18, 28, 42] as [number, number, number, number],
  grass: 0x4fa24f,
  orange: 0x63b55d,
  rock: 0x6ec16a,
  snow: 0x8ed08b,
  yellow: 0x5aad55,
};

// Controls

/**
 * Builder-visible terrain controls owned by this layer.
 */
export const terrainControls: ParameterDef[] = [
  {
    default: TERRAIN_DEFAULT_HEIGHT,
    group: "Terrain",
    icon: "Mountain",
    id: "terrain.height",
    label: "Terrain Height",
    max: 48,
    min: 8,
    step: 1,
  },
  {
    default: TERRAIN_DEFAULT_FREQUENCY,
    group: "Terrain",
    icon: "Waves",
    id: "terrain.frequency",
    label: "Terrain Frequency",
    max: 0.008,
    min: 0.0015,
    step: 0.0005,
  },
];

// Public API

/**
 * Create the terrain layer and register the terrain runtime manager.
 */
export function createTerrainLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  const terrainLayerGroup = createLayerGroup(
    templateState.terrain,
    "terrain",
    setupContext.scene,
  );
  const terrainManager = new TerrainManager({
    chunkSize: TERRAIN_CHUNK_SIZE,
    decorationsConfig: {
      rocksPerChunk: 0,
      treesPerChunk: 0,
    },
    geometryConfig: {
      colors: TERRAIN_COLOR_BANDS,
      segments: TERRAIN_SEGMENT_COUNT,
    },
    getHeightmapConfig: () => ({
      amplitude: readTemplateNumber(
        templateState,
        "terrain.height",
        TERRAIN_DEFAULT_HEIGHT,
      ),
      frequency: readTemplateNumber(
        templateState,
        "terrain.frequency",
        TERRAIN_DEFAULT_FREQUENCY,
      ),
      octaves: TERRAIN_HEIGHTMAP_OCTAVES,
      persistence: TERRAIN_HEIGHTMAP_PERSISTENCE,
    }),
    getRuntimeConfig: () => ({
      ringCountPerChunk: 0,
      treeDensity: 0,
      viewRadius: 2,
    }),
    maxPool: 24,
  });

  terrainLayerGroup.add(terrainManager.group);
  terrainManager.update(new THREE.Vector3());
  templateState.terrain.manager = terrainManager;
  templateState.terrain.materialTarget = terrainManager.group;
}

/**
 * Update the terrain runtime around the current camera position.
 */
export function updateTerrainLayer(
  templateState: TemplateState,
  tickContext: TickContext,
): void {
  const focusPosition =
    templateState.player?.rig.position ?? tickContext.camera.position;

  templateState.terrain.manager?.update(focusPosition);
}

/**
 * Dispose the terrain layer and its owned runtime manager.
 */
export function disposeTerrainLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  const terrainLayerGroup = templateState.terrain.group;

  if (terrainLayerGroup && templateState.terrain.manager) {
    terrainLayerGroup.remove(templateState.terrain.manager.group);
    templateState.terrain.manager.dispose();
  }

  delete templateState.terrain.manager;
  delete templateState.terrain.materialTarget;
  disposeLayerGroup(templateState.terrain, scene);
}
