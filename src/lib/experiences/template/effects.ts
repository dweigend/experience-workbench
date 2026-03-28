// Responsibility:
// Own temporary or render-stage visual effects such as post-processing,
// particles, impact visuals, and transition effects.
//
// Rules:
// - Keep persistent fog/cloud medium in atmosphere.ts.
// - Keep base materials in materials.ts.
// - Keep scene objects in objects.ts.
// - This file should own effect stacks and effect lifetimes.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

export const controls: ParameterDef[] = [];

export function createEffectsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("effects", setupContext.scene, templateState);
}

export function updateEffectsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - define the split between post-processing and transient world effects
  // - connect effect toggles and intensity controls
}

export function disposeEffectsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("effects", scene, templateState);
}
