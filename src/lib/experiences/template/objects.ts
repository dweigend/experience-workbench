// Responsibility:
// Own placed scene content: props, instanced assets, landmark groups, and
// object-level arrangement.
//
// Rules:
// - This file owns objects, not their generic material graphs.
// - Prefer library/runtime placement helpers over ad-hoc duplication.
// - Keep terrain topology in terrain.ts and lighting in lights.ts.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

export const controls: ParameterDef[] = [];

export function createObjectsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("objects", setupContext.scene, templateState);
}

export function updateObjectsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - add object slots and placement rules
  // - define how objects consume materials without duplicating material logic
}

export function disposeObjectsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("objects", scene, templateState);
}
