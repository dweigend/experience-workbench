// Responsibility:
// Own the air medium: fog, haze, clouds, weather density, and large-scale
// atmospheric mood.
//
// Rules:
// - Keep real lights in lights.ts.
// - Keep visible celestial bodies in sky.ts.
// - Keep surface materials in materials.ts.
// - This file should describe how the world "feels", not what meshes exist.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

export const controls: ParameterDef[] = [];

export function createAtmosphereLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("atmosphere", setupContext.scene, templateState);
}

export function updateAtmosphereLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - add fog and aerial-perspective ownership
  // - clarify the split between persistent atmosphere and temporary effects
}

export function disposeAtmosphereLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("atmosphere", scene, templateState);
}
