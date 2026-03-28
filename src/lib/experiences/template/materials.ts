// Responsibility:
// Own material choice, material assignment, and experience-specific
// composition of reusable TSL/material building blocks.
//
// Rules:
// - Generic material logic belongs in the shared library, not here.
// - This file chooses, configures, and assigns materials for this experience.
// - Do not create scene layout or object placement here.
// - Follow TSL / NodeMaterial thinking, not raw fragment-vs-vertex splitting.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

export const controls: ParameterDef[] = [];

export function createMaterialsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("materials", setupContext.scene, templateState);
}

export function updateMaterialsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - bind library/runtime materials to terrain and object targets
  // - expose experience-level material slots and presets
}

export function disposeMaterialsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("materials", scene, templateState);
}
