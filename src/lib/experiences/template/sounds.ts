// Responsibility:
// Own the audio scene: ambient beds, emitters, buses, one-shots, and reactive
// sound behavior.
//
// Rules:
// - Keep visual effects out of this file.
// - Keep object placement out of this file.
// - Own audio routing and audio lifecycles only.

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

export const controls: ParameterDef[] = [];

export function createSoundsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup("sounds", setupContext.scene, templateState);
}

export function updateSoundsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - add listener ownership and sound buses
  // - define a clear relationship between world events and sound triggers
}

export function disposeSoundsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup("sounds", scene, templateState);
}
