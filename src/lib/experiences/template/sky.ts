// Responsibility:
// Own the visible sky layer: sky dome, sun/moon disc visuals, stars, horizon,
// and other purely celestial backdrop elements.
//
// Rules:
// - This file controls the backdrop, not the actual light rig.
// - Read light direction if needed, but do not own THREE.Light objects here.
// - Keep fog and air-medium behavior in atmosphere.ts.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

export const controls: ParameterDef[] = [];

export function createSkyLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("sky", setupContext.scene, templateState);
}

export function updateSkyLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - add a sky-dome or sky-node implementation
  // - optionally mirror sun direction from lights.ts as read-only input
}

export function disposeSkyLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("sky", scene, templateState);
}
