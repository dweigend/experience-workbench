// Role: kernel
// Audience: advanced, fix-only
// Builder: advanced
//
// Responsibility:
// Define the hidden public contract of the fresh-start template and wire the
// visible layer files into one running experience.
//
// This file is not a normal day-to-day editing surface. It keeps the exported
// manifest stable for the platform, initializes shared kernel state, and calls
// the visible layer lifecycles in a predictable order. Domain behavior belongs
// in the visible layer files. The manifest should stay small, readable, and
// focused on orchestration only.
//
// Owns:
// - public experience contract
// - layer lifecycle order
// - template bootstrapping
//
// Must not own:
// - layer-specific behavior
// - reusable runtime implementations

// Imports

import type { ExperienceManifest } from "../types";
import {
  atmosphereControls,
  createAtmosphereLayer,
  disposeAtmosphereLayer,
  updateAtmosphereLayer,
} from "./atmosphere";

import {
  createEffectsLayer,
  disposeEffectsLayer,
  effectsControls,
  updateEffectsLayer,
} from "./effects";

import {
  createLightsLayer,
  disposeLightsLayer,
  lightsControls,
  updateLightsLayer,
} from "./lights";

import {
  createMaterialsLayer,
  disposeMaterialsLayer,
  materialsControls,
  updateMaterialsLayer,
} from "./materials";

import {
  createObjectsLayer,
  disposeObjectsLayer,
  objectsControls,
  updateObjectsLayer,
} from "./objects";

import {
  createSkyLayer,
  disposeSkyLayer,
  skyControls,
  updateSkyLayer,
} from "./sky";

import {
  createSoundsLayer,
  disposeSoundsLayer,
  soundsControls,
  updateSoundsLayer,
} from "./sounds";

import {
  collectLayerControls,
  createTemplateState,
  type TemplateState,
} from "./state";

import {
  createTerrainLayer,
  disposeTerrainLayer,
  terrainControls,
  updateTerrainLayer,
} from "./terrain";

// Constants

const TEMPLATE_CAMERA_DEFAULTS = {
  far: 2000,
  fov: 55,
  near: 0.1,
} as const;

const TEMPLATE_CAMERA_LOOK_AT = {
  x: 0,
  y: 10,
  z: 0,
} as const;

const TEMPLATE_SCENE_DEFAULTS = {
  ambientIntensity: 0,
  background: "#8fc4ff",
  fogColor: "#8fc4ff",
  fogFar: 420,
  fogNear: 0,
  sunColor: "#fff2c2",
  sunIntensity: 0,
  sunPosition: { x: 120, y: 180, z: 40 },
} as const;

const TEMPLATE_SPAWN_POSITION = {
  x: 0,
  y: 34,
  z: 84,
} as const;

const templateLayerParameters = collectLayerControls([
  terrainControls,
  skyControls,
  atmosphereControls,
  materialsControls,
  objectsControls,
  effectsControls,
  soundsControls,
  lightsControls,
]);

// Public API

/**
 * Public manifest for the fresh-start template.
 */
export const manifest: ExperienceManifest = {
  // Identity
  id: "my-experience",
  name: "My Experience",
  description: "TODO: Beschreibe deine Experience in einem Satz",
  version: "0.1.0",
  author: "TODO: Dein Name",

  // Contract
  parameters: templateLayerParameters,
  outputs: [],
  interfaces: { orientation: false, speed: false },
  camera: TEMPLATE_CAMERA_DEFAULTS,
  scene: TEMPLATE_SCENE_DEFAULTS,
  spawn: { position: TEMPLATE_SPAWN_POSITION },

  // Lifecycle
  setup: async (setupContext) => {
    const templateState = createTemplateState({
      camera: setupContext.camera,
      layerControls: templateLayerParameters,
      scene: setupContext.scene,
    });

    setupContext.camera.position.set(
      TEMPLATE_SPAWN_POSITION.x,
      TEMPLATE_SPAWN_POSITION.y,
      TEMPLATE_SPAWN_POSITION.z,
    );
    setupContext.camera.lookAt(
      TEMPLATE_CAMERA_LOOK_AT.x,
      TEMPLATE_CAMERA_LOOK_AT.y,
      TEMPLATE_CAMERA_LOOK_AT.z,
    );

    createTerrainLayer(setupContext, templateState);
    createSkyLayer(setupContext, templateState);
    createAtmosphereLayer(setupContext, templateState);
    createLightsLayer(setupContext, templateState);
    await createMaterialsLayer(setupContext, templateState);
    createObjectsLayer(setupContext, templateState);
    createEffectsLayer(setupContext, templateState);
    createSoundsLayer(setupContext, templateState);

    return templateState;
  },
  tick: (experienceState, tickContext) => {
    const templateState = experienceState as TemplateState;

    updateTerrainLayer(templateState, tickContext);
    updateSkyLayer(templateState, tickContext);
    updateAtmosphereLayer(templateState, tickContext);
    updateLightsLayer(templateState, tickContext);
    updateMaterialsLayer(templateState, tickContext);
    updateObjectsLayer(templateState, tickContext);
    updateEffectsLayer(templateState, tickContext);
    updateSoundsLayer(templateState, tickContext);

    return { state: templateState };
  },
  applySettings: (parameterId, value, experienceState, _scene) => {
    const templateState = experienceState as TemplateState;
    templateState.runtimeValues[parameterId] = value;
  },
  updatePlayer: (_orientation, _speed, _experienceState, _delta) => {
    // This template intentionally starts without a visible player surface.
    // If locomotion returns later, keep it hidden in the kernel or library.
  },
  dispose: (experienceState, scene) => {
    const templateState = experienceState as TemplateState;

    disposeSoundsLayer(templateState, scene);
    disposeEffectsLayer(templateState, scene);
    disposeObjectsLayer(templateState, scene);
    disposeMaterialsLayer(templateState, scene);
    disposeLightsLayer(templateState, scene);
    disposeAtmosphereLayer(templateState, scene);
    disposeSkyLayer(templateState, scene);
    disposeTerrainLayer(templateState, scene);
  },
};
