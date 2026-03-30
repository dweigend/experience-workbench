// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own the audio scene for the fresh-start template.
//
// This file will later own ambient beds, emitters, buses, and reactive sound
// behavior. In the first pass it stays intentionally small so the template can
// lock in clean file boundaries before introducing audio runtime ownership.
//
// Owns:
// - audio routing for this experience
// - audio emitter lifecycle
//
// Must not own:
// - visuals
// - terrain topology
// - lighting

// Imports

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

// Controls

/**
 * Builder-visible sound controls owned by this layer.
 *
 * The first pass keeps this empty until the template gains concrete audio
 * behavior.
 */
export const soundsControls: ParameterDef[] = [];

// Public API

/**
 * Create the sounds layer group.
 */
export function createSoundsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup(templateState.sounds, "sounds", setupContext.scene);
}

/**
 * Update the sounds layer.
 *
 * The first pass keeps sound logic intentionally empty.
 */
export function updateSoundsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - add listener ownership and sound buses
  // - define a clear relationship between world events and sound triggers
}

/**
 * Dispose the sounds layer group.
 */
export function disposeSoundsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup(templateState.sounds, scene);
}
