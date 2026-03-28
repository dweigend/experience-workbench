// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own the physical light rig of the fresh-start template.
//
// This file is the primary visible editing surface for ambient light, sun
// light, and shadow-capable light setup. It owns actual `THREE.Light` objects,
// not the visual sky dome or fog medium. The light rig is intentionally small
// in the first pass so the template keeps one readable lighting file.
//
// Owns:
// - light controls
// - ambient light lifecycle
// - sun light lifecycle
//
// Must not own:
// - sky visuals
// - fog values
// - material behavior

// Imports

import * as THREE from "three";

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  readTemplateNumber,
  type TemplateState,
} from "./state";

// Constants

const LIGHTS_DEFAULT_AMBIENT_INTENSITY = 0.45;
const LIGHTS_DEFAULT_SUN_INTENSITY = 1.4;
const LIGHTS_DEFAULT_SUN_COLOR = "#fff2c2";
const LIGHTS_DEFAULT_SUN_POSITION = new THREE.Vector3(120, 180, 40);

// Controls

/**
 * Builder-visible light controls owned by this layer.
 */
export const lightsControls: ParameterDef[] = [
  {
    default: LIGHTS_DEFAULT_AMBIENT_INTENSITY,
    group: "Lights",
    icon: "LampDesk",
    id: "lights.ambientIntensity",
    label: "Ambient",
    max: 2,
    min: 0,
    step: 0.05,
  },
  {
    default: LIGHTS_DEFAULT_SUN_INTENSITY,
    group: "Lights",
    icon: "Sun",
    id: "lights.sunIntensity",
    label: "Sun Intensity",
    max: 3,
    min: 0,
    step: 0.1,
  },
];

// Public API

/**
 * Create the ambient and sun lights owned by this template instance.
 */
export function createLightsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  const lightsLayerGroup = createLayerGroup(
    templateState.lights,
    "lights",
    setupContext.scene,
  );
  const templateAmbientLight = new THREE.AmbientLight(
    0xffffff,
    readTemplateNumber(
      templateState,
      "lights.ambientIntensity",
      LIGHTS_DEFAULT_AMBIENT_INTENSITY,
    ),
  );
  const sunLight = new THREE.DirectionalLight(
    LIGHTS_DEFAULT_SUN_COLOR,
    readTemplateNumber(
      templateState,
      "lights.sunIntensity",
      LIGHTS_DEFAULT_SUN_INTENSITY,
    ),
  );

  sunLight.castShadow = true;
  sunLight.position.copy(LIGHTS_DEFAULT_SUN_POSITION);
  sunLight.shadow.mapSize.set(1024, 1024);

  lightsLayerGroup.add(templateAmbientLight);
  lightsLayerGroup.add(sunLight);
  templateState.lights.ambientLight = templateAmbientLight;
  templateState.lights.sunLight = sunLight;
}

/**
 * Sync light intensities with the current runtime control values.
 */
export function updateLightsLayer(
  templateState: TemplateState,
  _tickContext: TickContext,
): void {
  if (templateState.lights.ambientLight) {
    templateState.lights.ambientLight.intensity = readTemplateNumber(
      templateState,
      "lights.ambientIntensity",
      LIGHTS_DEFAULT_AMBIENT_INTENSITY,
    );
  }

  if (templateState.lights.sunLight) {
    templateState.lights.sunLight.intensity = readTemplateNumber(
      templateState,
      "lights.sunIntensity",
      LIGHTS_DEFAULT_SUN_INTENSITY,
    );
  }
}

/**
 * Remove the light references owned by this layer and unregister the group.
 */
export function disposeLightsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  delete templateState.lights.ambientLight;
  delete templateState.lights.sunLight;
  disposeLayerGroup(templateState.lights, scene);
}
