// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own temporary or render-stage visual effects for the fresh-start template.
//
// This file is reserved for transient effects, post-processing decisions, and
// time-bound visual overlays. The first pass keeps it intentionally empty so
// the template can establish clean ownership boundaries before effect systems
// are introduced.
//
// Owns:
// - temporary visual effect stacks
// - post-processing decisions for this experience
//
// Must not own:
// - persistent atmosphere
// - object placement
// - base material logic

// Imports

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

// Controls

/**
 * Builder-visible effect controls owned by this layer.
 *
 * The first pass keeps this empty until there is a concrete effect system.
 */
export const effectsControls: ParameterDef[] = [];

// Public API

/**
 * Create the effects layer group.
 */
export function createEffectsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup(templateState.effects, "effects", setupContext.scene);
}

/**
 * Update the effects layer.
 *
 * The first pass keeps effect logic intentionally empty.
 */
export function updateEffectsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - define the split between post-processing and transient world effects
  // - connect effect toggles and intensity controls
}

/**
 * Dispose the effects layer group.
 */
export function disposeEffectsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup(templateState.effects, scene);
}
