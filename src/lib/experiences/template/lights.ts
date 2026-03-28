// Responsibility:
// Own the actual THREE.Light rig: ambient, sun, shadow settings, and light
// grouping.
//
// Rules:
// - This file owns physical light objects.
// - Sky visuals belong in sky.ts.
// - Fog and haze belong in atmosphere.ts.
// - Surface response belongs in materials.ts.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

export const controls: ParameterDef[] = [];

export function createLightsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("lights", setupContext.scene, templateState);
}

export function updateLightsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - create a default light rig aligned with the visible sky layer
  // - expose shadow quality and light intensity controls
}

export function disposeLightsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("lights", scene, templateState);
}
