// Role: kernel
// Audience: advanced, fix-only
// Builder: advanced
//
// Responsibility:
// Define the hidden kernel state and shared helpers for the fresh-start
// experience template.
//
// This file stores only neutral shared state and tiny helper functions. It
// must not own visible creative behavior. Each visible layer owns exactly one
// substate branch below. Cross-layer reads are allowed through these branches,
// but cross-layer writes are not. If two visible layers need the same generic
// logic, that logic belongs in `src/lib/library`, not here.

// Imports

import * as THREE from "three";

import type { FlightPlayer } from "$lib/library/runtime/player/flight-player";
import type { TerrainManager } from "$lib/library/runtime/world/terrain-manager";

import type { ExperienceState, ParameterDef } from "../types";

// Types

export type TemplateLayerId =
  | "terrain"
  | "sky"
  | "atmosphere"
  | "materials"
  | "objects"
  | "effects"
  | "sounds"
  | "lights";

interface TemplateLayerState {
  group?: THREE.Group;
}

export interface TemplateTerrainState extends TemplateLayerState {
  manager?: TerrainManager;
  materialTarget?: THREE.Group;
}

export interface TemplateSkyState extends TemplateLayerState {
  mesh?: THREE.Mesh;
}

export interface TemplateAtmosphereState extends TemplateLayerState {}

export interface TemplateMaterialsState extends TemplateLayerState {
  terrainMaterial?: THREE.Material;
}

export interface TemplateObjectsState extends TemplateLayerState {}

export interface TemplateEffectsState extends TemplateLayerState {}

export interface TemplateSoundsState extends TemplateLayerState {}

export interface TemplateLightsState extends TemplateLayerState {
  ambientLight?: THREE.AmbientLight;
  sunLight?: THREE.DirectionalLight;
}

export interface TemplateState extends ExperienceState {
  camera: THREE.PerspectiveCamera;
  player?: FlightPlayer;
  scene: THREE.Scene;
  runtimeValues: Record<string, number | boolean | string>;
  atmosphere: TemplateAtmosphereState;
  effects: TemplateEffectsState;
  lights: TemplateLightsState;
  materials: TemplateMaterialsState;
  objects: TemplateObjectsState;
  sounds: TemplateSoundsState;
  sky: TemplateSkyState;
  terrain: TemplateTerrainState;
}

// Public API

/**
 * Create the shared kernel state for one template instance.
 */
export function createTemplateState(input: {
  camera: THREE.PerspectiveCamera;
  layerControls: readonly ParameterDef[];
  scene: THREE.Scene;
}): TemplateState {
  return {
    atmosphere: {},
    camera: input.camera,
    effects: {},
    lights: {},
    materials: {},
    objects: {},
    runtimeValues: Object.fromEntries(
      input.layerControls.map((layerControl) => [
        layerControl.id,
        layerControl.default,
      ]),
    ),
    scene: input.scene,
    sky: {},
    sounds: {},
    terrain: {},
  };
}

/**
 * Merge all layer-local control arrays into the manifest parameter list.
 */
export function collectLayerControls(
  layerControls: readonly ParameterDef[][],
): ParameterDef[] {
  return layerControls.flatMap((controls) => controls);
}

/**
 * Read a boolean runtime value from the shared runtime map.
 */
export function readTemplateBoolean(
  templateState: TemplateState,
  runtimeValueId: string,
  fallbackValue: boolean,
): boolean {
  const runtimeValue = templateState.runtimeValues[runtimeValueId];

  return typeof runtimeValue === "boolean" ? runtimeValue : fallbackValue;
}

/**
 * Read a color runtime value from the shared runtime map.
 */
export function readTemplateColor(
  templateState: TemplateState,
  runtimeValueId: string,
  fallbackValue: string,
): string {
  const runtimeValue = templateState.runtimeValues[runtimeValueId];

  return typeof runtimeValue === "string" ? runtimeValue : fallbackValue;
}

/**
 * Read a numeric runtime value from the shared runtime map.
 */
export function readTemplateNumber(
  templateState: TemplateState,
  runtimeValueId: string,
  fallbackValue: number,
): number {
  const runtimeValue = templateState.runtimeValues[runtimeValueId];

  return typeof runtimeValue === "number" ? runtimeValue : fallbackValue;
}

/**
 * Create and register the scene group owned by one visible layer.
 */
export function createLayerGroup(
  layerState: TemplateLayerState,
  layerId: TemplateLayerId,
  scene: THREE.Scene,
): THREE.Group {
  const group = new THREE.Group();
  group.name = `template:${layerId}`;
  layerState.group = group;
  scene.add(group);
  return group;
}

/**
 * Remove and unregister the scene group owned by one visible layer.
 */
export function disposeLayerGroup(
  layerState: TemplateLayerState,
  scene: THREE.Scene,
): void {
  const group = layerState.group;

  if (!group) return;

  scene.remove(group);
  delete layerState.group;
}
