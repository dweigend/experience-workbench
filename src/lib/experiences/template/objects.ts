// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own placed scene content for the fresh-start template.
//
// This file is the visible editing surface for object placement, landmark
// groups, and reusable scene content that sits on top of terrain. In the first
// pass it intentionally stays minimal so the template keeps clean file
// boundaries without inventing placeholder object systems too early.
//
// Owns:
// - object placement rules
// - object lifecycle for this experience
//
// Must not own:
// - terrain generation
// - light rig
// - generic material code

// Imports

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
  createLayerGroup,
  disposeLayerGroup,
  type TemplateState,
} from "./state";

// Controls

/**
 * Builder-visible object controls owned by this layer.
 *
 * The first pass intentionally keeps this empty until object ownership is more
 * concrete.
 */
export const objectsControls: ParameterDef[] = [];

// Public API

/**
 * Create the object layer group.
 */
export function createObjectsLayer(
  setupContext: SetupContext,
  templateState: TemplateState,
): void {
  createLayerGroup(templateState.objects, "objects", setupContext.scene);
}

/**
 * Update the object layer.
 *
 * The first pass keeps object logic intentionally empty.
 */
export function updateObjectsLayer(
  _templateState: TemplateState,
  _tickContext: TickContext,
): void {
  // Next session:
  // - add object slots and placement rules
  // - define how objects consume materials without duplicating material logic
}

/**
 * Dispose the object layer group.
 */
export function disposeObjectsLayer(
  templateState: TemplateState,
  scene: SetupContext["scene"],
): void {
  disposeLayerGroup(templateState.objects, scene);
}
