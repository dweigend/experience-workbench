// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own the atmosphere layer of the fresh-start template.
//
// This file is the primary visible editing surface for the air medium:
// distance fog, haze mood, and global atmospheric depth cues. It reads and
// updates scene fog, but it does not own terrain meshes, sky dome geometry, or
// physical light objects. The atmosphere file should explain how the world
// feels in depth, not what gets spawned in the scene.
//
// Owns:
// - fog controls
// - scene fog values
//
// Must not own:
// - terrain topology
// - sky meshes
// - light creation

// Imports

import * as THREE from "three";

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  readTemplateColor,
  readTemplateNumber,
  type TemplateState,
} from "./state";

// Constants

const ATMOSPHERE_DEFAULT_FOG_COLOR = "#8fc4ff";
const ATMOSPHERE_DEFAULT_FOG_FAR = 420;
const ATMOSPHERE_DEFAULT_FOG_NEAR = 120;

// Controls

/**
 * Builder-visible atmosphere controls owned by this layer.
 */
export const atmosphereControls: ParameterDef[] = [
  {
    default: ATMOSPHERE_DEFAULT_FOG_NEAR,
    group: "Atmosphere",
    icon: "CloudFog",
    id: "atmosphere.fogNear",
    label: "Fog Near",
    max: 220,
    min: 20,
    step: 5,
  },
  {
    default: ATMOSPHERE_DEFAULT_FOG_FAR,
    group: "Atmosphere",
    icon: "CloudFog",
    id: "atmosphere.fogFar",
    label: "Fog Far",
    max: 720,
    min: 120,
    step: 10,
  },
  {
    default: ATMOSPHERE_DEFAULT_FOG_COLOR,
    group: "Atmosphere",
    icon: "Palette",
    id: "atmosphere.fogColor",
    label: "Fog Color",
    max: 1,
    min: 0,
    step: 1,
    type: "color",
  },
];

// Logic

function applyAtmosphereFog(templateState: TemplateState): void {
  const atmosphereFogNear = readTemplateNumber(
    templateState,
    "atmosphere.fogNear",
    ATMOSPHERE_DEFAULT_FOG_NEAR,
  );
  const atmosphereFogFar = readTemplateNumber(
    templateState,
    "atmosphere.fogFar",
    ATMOSPHERE_DEFAULT_FOG_FAR,
  );
  const atmosphereFogColor = readTemplateColor(
    templateState,
    "atmosphere.fogColor",
    ATMOSPHERE_DEFAULT_FOG_COLOR,
  );

  templateState.scene.fog = new THREE.Fog(
    atmosphereFogColor,
    atmosphereFogNear,
    Math.max(atmosphereFogNear + 1, atmosphereFogFar),
  );
}

// Public API

/**
 * Create the atmosphere layer and initialize the fog state.
 */
export function createAtmosphereLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup(templateState.atmosphere, "atmosphere", setupContext.scene);
  applyAtmosphereFog(templateState);
}

/**
 * Sync the shared scene fog with the current atmosphere control values.
 */
export function updateAtmosphereLayer(
  templateState: TemplateState,
  _tickContext: TickContext,
): void {
  applyAtmosphereFog(templateState);
}

/**
 * Remove the atmosphere-owned fog state and unregister the layer group.
 */
export function disposeAtmosphereLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  scene.fog = null;
  disposeLayerGroup(templateState.atmosphere, scene);
}
