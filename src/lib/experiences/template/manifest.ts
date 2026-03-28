// Responsibility:
// Hidden kernel file. Define the public experience contract, wire layer
// lifecycles together, and keep the exported surface stable for the platform.
//
// Rules:
// - Do not treat this as a normal designer editing surface.
// - Keep orchestration here; keep domain behavior inside the visible layer files.
// - Preserve placeholder strings so scaffold.server.ts can still stamp new ids.

import type { ExperienceManifest } from "../types";
import { createAtmosphereLayer, disposeAtmosphereLayer, controls as atmosphereControls, updateAtmosphereLayer } from "./atmosphere";
import { createEffectsLayer, disposeEffectsLayer, controls as effectsControls, updateEffectsLayer } from "./effects";
import { createLightsLayer, disposeLightsLayer, controls as lightsControls, updateLightsLayer } from "./lights";
import { createMaterialsLayer, disposeMaterialsLayer, controls as materialsControls, updateMaterialsLayer } from "./materials";
import { createObjectsLayer, disposeObjectsLayer, controls as objectsControls, updateObjectsLayer } from "./objects";
import { createSkyLayer, disposeSkyLayer, controls as skyControls, updateSkyLayer } from "./sky";
import { createSoundsLayer, disposeSoundsLayer, controls as soundsControls, updateSoundsLayer } from "./sounds";
import { collectLayerControls, createTemplateState, type TemplateState } from "./state";
import { createTerrainLayer, disposeTerrainLayer, controls as terrainControls, updateTerrainLayer } from "./terrain";

const TEMPLATE_CAMERA_DEFAULTS = {
  fov: 60,
  near: 0.1,
  far: 1500,
} as const;

const TEMPLATE_SCENE_DEFAULTS = {
  background: "#0f1720",
  fogNear: 120,
  fogFar: 420,
  fogColor: "#0f1720",
  ambientIntensity: 0.4,
  sunIntensity: 1.2,
  sunColor: "#fff1c4",
  sunPosition: { x: 60, y: 90, z: 30 },
} as const;

const TEMPLATE_SPAWN_POSITION = {
  x: 0,
  y: 8,
  z: 12,
} as const;

const parameters = collectLayerControls([
  terrainControls,
  skyControls,
  atmosphereControls,
  materialsControls,
  objectsControls,
  effectsControls,
  soundsControls,
  lightsControls,
]);

export const manifest: ExperienceManifest = {
  // Identity
  id: "my-experience",
  name: "My Experience",
  description: "TODO: Beschreibe deine Experience in einem Satz",
  version: "0.1.0",
  author: "TODO: Dein Name",

  // Contract
  parameters,
  outputs: [],
  interfaces: { orientation: false, speed: false },
  camera: TEMPLATE_CAMERA_DEFAULTS,
  scene: TEMPLATE_SCENE_DEFAULTS,
  spawn: { position: TEMPLATE_SPAWN_POSITION },

  // Lifecycle
  setup: async (setupContext) => {
    const templateState = createTemplateState();

    createTerrainLayer(setupContext, templateState);
    createSkyLayer(setupContext, templateState);
    createAtmosphereLayer(setupContext, templateState);
    createLightsLayer(setupContext, templateState);
    createMaterialsLayer(setupContext, templateState);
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
  applySettings: (parameterId, value, experienceState) => {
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
