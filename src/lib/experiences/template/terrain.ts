// Responsibility:
// Own ground topology, terrain layout, water-body placement, and large surface
// decisions for the world base.
//
// Rules:
// - Own the terrain scene group only.
// - Use library/runtime terrain blocks instead of embedding generic algorithms.
// - Do not configure sky, fog, lights, audio, or post-processing here.
// - Prefer readable terrain intentions over low-level renderer detail.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

// Auto-collected by the builder. Keep control ids namespaced by layer.
export const controls: ParameterDef[] = [];

export function createTerrainLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("terrain", setupContext.scene, templateState);
}

export function updateTerrainLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - connect library/runtime terrain blocks
  // - establish terrain ownership for water surfaces and placement anchors
}

export function disposeTerrainLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("terrain", scene, templateState);
}
