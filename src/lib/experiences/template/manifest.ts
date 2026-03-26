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

export const manifest: ExperienceManifest = {
  id: "my-experience",
  name: "My Experience",
  description: "TODO: Beschreibe deine Experience in einem Satz",
  version: "0.1.0",
  author: "TODO: Dein Name",
  parameters,
  outputs: [],
  interfaces: { orientation: true, speed: true },
  camera: { fov: 75, near: 0.1, far: 1200 },
  scene: {
    background: "#79b8ff",
    fogNear: 80,
    fogFar: 260,
    fogColor: "#79b8ff",
    ambientIntensity: 0.45,
    sunIntensity: 1.4,
    sunColor: "#fff2c2",
    sunPosition: { x: 120, y: 180, z: 40 },
  },
  spawn: { position: { x: 0, y: 28, z: 0 } },
  setup: async (ctx) => {
    const world = await createWorld(ctx);
    const player = createTemplatePlayer(world.runtime);
    player.lerpAlpha = world.runtime.lerpAlpha;
    player.rollYawMultiplier = world.runtime.rollYawMultiplier;
    player.minClearance = 10;
    ctx.scene.add(player.rig);
    world.terrain.update(player.rig.position);
    world.syncGroundMaterial();
    const environment = createEnvironment(ctx);

    return {
      ...createInitialPlayerState(player),
      ...world,
      ...environment,
    } satisfies TemplateState;
  },
  tick: (state, ctx) => {
    const s = state as TemplateState;
    updateWorld(s, ctx.delta);
    updateEnvironment(s, ctx.elapsed);
    return { state: s };
  },
  applySettings,
  updatePlayer,
  dispose: (state, scene) => {
    const s = state as TemplateState;
    disposeWorld(s, scene);
    disposeEnvironment(s, scene);
  },
};
