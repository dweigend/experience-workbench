import type { ExperienceManifest } from "../types";
import {
  createEnvironment,
  disposeEnvironment,
  updateEnvironment,
} from "./environment";
import { createInitialPlayerState, updatePlayer } from "./player";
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
  interfaces: { orientation: true, speed: false },
  camera: { fov: 70, near: 0.1, far: 500 },
  scene: {
    background: "#0f1720",
    fogNear: 30,
    fogFar: 180,
    fogColor: "#0f1720",
    ambientIntensity: 0.5,
    sunIntensity: 1.4,
    sunColor: "#ffffff",
    sunPosition: { x: 50, y: 80, z: 30 },
  },
  spawn: { position: { x: 0, y: 2, z: 0 } },
  setup: async (ctx) => {
    const world = createWorld(ctx);
    const environment = createEnvironment(ctx);

    return {
      ...createInitialPlayerState(ctx.camera),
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
