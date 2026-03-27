import { createNoise2D } from "simplex-noise";

export interface HeightmapConfig {
  amplitude: number;
  frequency: number;
  octaves: number;
  persistence: number;
}

export const DEFAULT_HEIGHTMAP: HeightmapConfig = {
  amplitude: 60,
  frequency: 0.005,
  octaves: 5,
  persistence: 0.45,
};

const noise2D = createNoise2D();

export function getHeight(
  worldX: number,
  worldZ: number,
  config: Partial<HeightmapConfig> = {},
) {
  const resolved = { ...DEFAULT_HEIGHTMAP, ...config };
  let amplitude = resolved.amplitude;
  let frequency = resolved.frequency;
  let total = 0;

  for (let octave = 0; octave < resolved.octaves; octave += 1) {
    total += noise2D(worldX * frequency, worldZ * frequency) * amplitude;
    amplitude *= resolved.persistence;
    frequency *= 2;
  }

  return total;
}
