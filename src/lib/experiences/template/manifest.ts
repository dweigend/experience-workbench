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

import { FlightPlayer } from "$lib/library/runtime/player/flight-player";
import { sampleHeightmap } from "$lib/library/runtime/world/heightmap";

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

const TEMPLATE_PLAYER_DEFAULTS = {
  baseSpeed: 18,
  far: 2000,
  fov: 55,
  lerpAlpha: 0.14,
  minClearance: 10,
  near: 0.1,
  rollYawMultiplier: 1.5,
  terrainSlowdown: 0.72,
} as const;

const TEMPLATE_PLAYER_HEIGHTMAP = {
  octaves: 4,
  persistence: 0.5,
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

// Logic

function createTemplateFlightPlayer(
  templateState: TemplateState,
): FlightPlayer {
  return new FlightPlayer({
    baseSpeed: TEMPLATE_PLAYER_DEFAULTS.baseSpeed,
    far: TEMPLATE_PLAYER_DEFAULTS.far,
    fov: TEMPLATE_PLAYER_DEFAULTS.fov,
    getTerrainHeight: (worldX, worldZ) =>
      sampleHeightmap(worldX, worldZ, {
        amplitude: templateState.runtimeValues["terrain.height"] as number,
        frequency: templateState.runtimeValues["terrain.frequency"] as number,
        octaves: TEMPLATE_PLAYER_HEIGHTMAP.octaves,
        persistence: TEMPLATE_PLAYER_HEIGHTMAP.persistence,
      }),
    near: TEMPLATE_PLAYER_DEFAULTS.near,
    spawnPosition: TEMPLATE_SPAWN_POSITION,
    terrainSlowdown: TEMPLATE_PLAYER_DEFAULTS.terrainSlowdown,
  });
}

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
  interfaces: { orientation: true, speed: true },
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
    const flightPlayer = createTemplateFlightPlayer(templateState);

    flightPlayer.lerpAlpha = TEMPLATE_PLAYER_DEFAULTS.lerpAlpha;
    flightPlayer.minClearance = TEMPLATE_PLAYER_DEFAULTS.minClearance;
    flightPlayer.rollYawMultiplier = TEMPLATE_PLAYER_DEFAULTS.rollYawMultiplier;

    setupContext.scene.add(flightPlayer.rig);
    templateState.camera = flightPlayer.camera;
    templateState.player = flightPlayer;

    flightPlayer.camera.lookAt(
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
    templateState.terrain.manager?.update(flightPlayer.rig.position);

    return templateState;
  },
  tick: (experienceState, tickContext) => {
    const templateState = experienceState as TemplateState;

    templateState.player?.tick(tickContext.delta);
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
  updatePlayer: (orientation, speed, experienceState, _delta) => {
    const templateState = experienceState as TemplateState;

    templateState.player?.updateOrientation({
      type: "orientation",
      pitch: orientation.pitch,
      roll: orientation.roll,
      timestamp: 0,
    });
    templateState.player?.updateSpeed({
      type: "speed",
      action: "accelerate",
      active: speed.accelerate,
      timestamp: 0,
    });
    templateState.player?.updateSpeed({
      type: "speed",
      action: "brake",
      active: speed.brake,
      timestamp: 0,
    });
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

    if (templateState.player) {
      scene.remove(templateState.player.rig);
    }

    delete templateState.player;
  },
};
