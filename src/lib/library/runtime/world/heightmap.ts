// Role: shared-library
// Audience: fix-only, llm
// Builder: hidden
//
// Responsibility:
// Provide one reusable, runtime-ready height sampling function for terrain.
//
// This file owns only generic heightmap sampling. It does not know anything
// about one specific experience, builder layer, camera, or material setup.
// Experiences and layer files may choose amplitudes and frequencies, but the
// reusable noise logic stays here under the shared library root.

// Imports

import { createNoise2D } from "simplex-noise";

// Types

export interface HeightmapConfig {
  amplitude: number;
  frequency: number;
  octaves: number;
  persistence: number;
}

export const DEFAULT_HEIGHTMAP_CONFIG: HeightmapConfig = {
  amplitude: 60,
  frequency: 0.005,
  octaves: 5,
  persistence: 0.45,
};

// Logic

const sampleNoise2D = createNoise2D();

// Public API

/**
 * Sample the shared procedural heightmap at the given world position.
 */
export function sampleHeightmap(
  worldX: number,
  worldZ: number,
  heightmapConfig: Partial<HeightmapConfig> = {},
): number {
  const resolvedHeightmapConfig = {
    ...DEFAULT_HEIGHTMAP_CONFIG,
    ...heightmapConfig,
  };
  let currentAmplitude = resolvedHeightmapConfig.amplitude;
  let currentFrequency = resolvedHeightmapConfig.frequency;
  let accumulatedHeight = 0;

  for (
    let octaveIndex = 0;
    octaveIndex < resolvedHeightmapConfig.octaves;
    octaveIndex += 1
  ) {
    accumulatedHeight +=
      sampleNoise2D(worldX * currentFrequency, worldZ * currentFrequency) *
      currentAmplitude;
    currentAmplitude *= resolvedHeightmapConfig.persistence;
    currentFrequency *= 2;
  }

  return accumulatedHeight;
}
