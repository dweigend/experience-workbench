// Responsibility:
// Define the hidden template kernel state and shared helper functions.
// This file is not a user-facing editing surface. Keep runtime ownership,
// layer naming, and small cross-layer helpers here.

import * as THREE from "three";

import type { ExperienceState, ParameterDef } from "../types";

export type TemplateLayerId =
  | "terrain"
  | "sky"
  | "atmosphere"
  | "materials"
  | "objects"
  | "effects"
  | "sounds"
  | "lights";

export interface TemplateState extends ExperienceState {
  // Shared root groups by designer-facing layer.
  layers: Partial<Record<TemplateLayerId, THREE.Group>>;
  // Runtime values filled by applySettings(). The builder should derive its
  // controls by scanning layer files instead of maintaining a central registry.
  runtimeValues: Record<string, number | boolean | string>;
}

export function createTemplateState(): TemplateState {
  return {
    layers: {},
    runtimeValues: {},
  };
}

export function collectLayerControls(
  layerControls: readonly ParameterDef[][],
): ParameterDef[] {
  return layerControls.flatMap((controls) => controls);
}

export function createLayerGroup(
  layerId: TemplateLayerId,
  scene: THREE.Scene,
  state: TemplateState,
): THREE.Group {
  const group = new THREE.Group();
  group.name = `template:${layerId}`;
  state.layers[layerId] = group;
  scene.add(group);
  return group;
}

export function disposeLayerGroup(
  layerId: TemplateLayerId,
  scene: THREE.Scene,
  state: TemplateState,
): void {
  const group = state.layers[layerId];

  if (!group) return;

  scene.remove(group);
  delete state.layers[layerId];
}
