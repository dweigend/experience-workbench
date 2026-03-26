// Responsibility:
// Define the public experience contract and wire the focused runtime modules together.
// Keep runtime behavior in player.ts, world.ts, environment.ts, settings.ts, and shaders.ts.

import type { ExperienceManifest } from "../types";
import {
  createEnvironment,
  disposeEnvironment,
  updateEnvironment,
} from "./environment";
import {
  createInitialPlayerState,
  createTemplatePlayer,
  updatePlayer,
} from "./player";
import { parameters } from "./parameters";
import { applySettings } from "./settings";
import type { TemplateState } from "./state";
import { createWorld, disposeWorld, updateWorld } from "./world";

const TEMPLATE_SCENE_DEFAULTS = {
  background: "#79b8ff",
  fogNear: 80,
  fogFar: 260,
  fogColor: "#79b8ff",
  ambientIntensity: 0.45,
  sunIntensity: 1.4,
  sunColor: "#fff2c2",
  sunPosition: { x: 120, y: 180, z: 40 },
} as const;

const TEMPLATE_CAMERA_DEFAULTS = {
  fov: 75,
  near: 0.1,
  far: 1200,
} as const;

const TEMPLATE_SPAWN_POSITION = {
  x: 0,
  y: 28,
  z: 0,
} as const;

export const manifest: ExperienceManifest = {
  // Identity
  id: "my-experience",
  name: "My Experience",
  description: "TODO: Beschreibe deine Experience in einem Satz",
  version: "0.1.0",
  author: "TODO: Dein Name",

  // Editable contract
  parameters,
  outputs: [],
  interfaces: { orientation: true, speed: true },
  camera: TEMPLATE_CAMERA_DEFAULTS,
  scene: TEMPLATE_SCENE_DEFAULTS,
  spawn: { position: TEMPLATE_SPAWN_POSITION },

  // Lifecycle
  setup: async (setupContext) => {
    const worldResources = await createWorld(setupContext);
    const flightPlayer = createTemplatePlayer(worldResources.runtime);

    flightPlayer.lerpAlpha = worldResources.runtime.lerpAlpha;
    flightPlayer.rollYawMultiplier = worldResources.runtime.rollYawMultiplier;
    flightPlayer.minClearance = 10;

    setupContext.scene.add(flightPlayer.rig);
    worldResources.terrain.update(flightPlayer.rig.position);
    worldResources.syncGroundMaterial();

    const environmentResources = createEnvironment(setupContext);

    return {
      ...createInitialPlayerState(flightPlayer),
      ...worldResources,
      ...environmentResources,
    } satisfies TemplateState;
  },
  tick: (experienceState, tickContext) => {
    const templateState = experienceState as TemplateState;

    updateWorld(templateState, tickContext.delta);
    updateEnvironment(templateState, tickContext.elapsed);

    return { state: templateState };
  },
  applySettings,
  updatePlayer,
  dispose: (experienceState, scene) => {
    const templateState = experienceState as TemplateState;

    disposeWorld(templateState, scene);
    disposeEnvironment(templateState, scene);
  },
};
