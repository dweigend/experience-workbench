// Responsibility:
// Define the editable parameter contract for the builder and runtime UI.
// Keep this file declarative: metadata only, no scene mutations or runtime logic.

import type { ParameterDef } from "../types";

// Order matters: the builder presents parameters in the order they appear here.
export const parameters: ParameterDef[] = [
  // Player
  {
    id: "baseSpeed",
    label: "Base Speed",
    group: "Player",
    min: 6,
    max: 36,
    default: 18,
    step: 1,
    unit: "m/s",
    icon: "Gauge",
  },
  {
    id: "lerpAlpha",
    label: "Smoothing",
    group: "Player",
    min: 0.05,
    max: 0.3,
    default: 0.14,
    step: 0.01,
    icon: "Activity",
  },
  {
    id: "rollYawMultiplier",
    label: "Turn Sensitivity",
    group: "Player",
    min: 0.8,
    max: 3,
    default: 1.5,
    step: 0.1,
    icon: "RotateCw",
  },

  // World
  {
    id: "terrainAmplitude",
    label: "Terrain Height",
    group: "World",
    min: 8,
    max: 36,
    default: 18,
    step: 1,
    icon: "Mountain",
  },
  {
    id: "terrainFrequency",
    label: "Terrain Frequency",
    group: "World",
    min: 0.0015,
    max: 0.008,
    default: 0.0035,
    step: 0.0005,
    icon: "Waves",
  },

  // Environment
  {
    id: "fogFar",
    label: "Fog Far",
    group: "Environment",
    min: 80,
    max: 260,
    default: 180,
    step: 5,
    icon: "CloudFog",
  },
  {
    id: "sunIntensity",
    label: "Sun Intensity",
    group: "Environment",
    min: 0,
    max: 3,
    default: 1.4,
    step: 0.1,
    icon: "Sun",
  },
  {
    id: "ambientIntensity",
    label: "Ambient",
    group: "Environment",
    min: 0,
    max: 2,
    default: 0.45,
    step: 0.1,
    icon: "LampDesk",
  },
  {
    id: "skyTint",
    label: "Sky Tint",
    group: "Environment",
    type: "color",
    min: 0,
    max: 1,
    default: "#79b8ff",
    step: 1,
    icon: "Palette",
  },
];
