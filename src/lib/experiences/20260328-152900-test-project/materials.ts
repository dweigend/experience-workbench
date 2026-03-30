// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own material choice and material assignment for the fresh-start template.
//
// This file is the primary visible editing surface for experience-level
// material decisions. It selects and configures reusable material blocks from
// the shared library, then applies them to terrain or object targets in this
// template. It does not own terrain generation, scene layout, or generic
// reusable material implementations.
//
// Owns:
// - material controls
// - experience-specific material selection
// - assignment to registered material targets
//
// Must not own:
// - terrain generation
// - object spawning
// - generic reusable material code

// Imports

import type * as THREE from "three";
import {
	applyCheckerGroundMaterial,
	createCheckerGroundMaterial,
	updateCheckerGroundMaterial,
} from "$lib/library/runtime/materials/checker-ground";
import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
	createLayerGroup,
	disposeLayerGroup,
	readTemplateColor,
	readTemplateNumber,
	type TemplateState,
} from "./state";

// Constants

const MATERIALS_DEFAULT_DARK_COLOR = "#4f9a45";
const MATERIALS_DEFAULT_LIGHT_COLOR = "#7fd067";
const MATERIALS_DEFAULT_PATTERN_SCALE = 0.08;
const MATERIALS_DEFAULT_GLOW_COLOR = "#7fd067";
const MATERIALS_DEFAULT_GLOW_INTENSITY = 0.4;
const MATERIALS_PULSE_DURATION = 2.0;

// Controls

/**
 * Builder-visible material controls owned by this layer.
 */
export const materialsControls: ParameterDef[] = [
	{
		default: MATERIALS_DEFAULT_PATTERN_SCALE,
		group: "Materials",
		icon: "Grid2X2",
		id: "materials.groundPatternScale",
		label: "Ground Pattern Scale",
		max: 0.2,
		min: 0.02,
		step: 0.01,
	},
	{
		default: MATERIALS_DEFAULT_DARK_COLOR,
		group: "Materials",
		icon: "Palette",
		id: "materials.groundDarkColor",
		label: "Ground Dark Color",
		max: 1,
		min: 0,
		step: 1,
		type: "color",
	},
	{
		default: MATERIALS_DEFAULT_LIGHT_COLOR,
		group: "Materials",
		icon: "Palette",
		id: "materials.groundLightColor",
		label: "Ground Light Color",
		max: 1,
		min: 0,
		step: 1,
		type: "color",
	},
	{
		default: MATERIALS_DEFAULT_GLOW_COLOR,
		group: "Materials",
		icon: "Sparkles",
		id: "materials.glowColor",
		label: "Glow Color",
		max: 1,
		min: 0,
		step: 1,
		type: "color",
	},
	{
		default: MATERIALS_DEFAULT_GLOW_INTENSITY,
		group: "Materials",
		icon: "SunMedium",
		id: "materials.glowIntensity",
		label: "Glow Intensity",
		max: 1.5,
		min: 0,
		step: 0.05,
	},
];

// Logic

function readMaterialsConfig(templateState: TemplateState) {
	return {
		checkerScale: readTemplateNumber(
			templateState,
			"materials.groundPatternScale",
			MATERIALS_DEFAULT_PATTERN_SCALE,
		),
		darkColor: readTemplateColor(
			templateState,
			"materials.groundDarkColor",
			MATERIALS_DEFAULT_DARK_COLOR,
		),
		lightColor: readTemplateColor(
			templateState,
			"materials.groundLightColor",
			MATERIALS_DEFAULT_LIGHT_COLOR,
		),
		glowColor: readTemplateColor(
			templateState,
			"materials.glowColor",
			MATERIALS_DEFAULT_GLOW_COLOR,
		),
		glowIntensity: readTemplateNumber(
			templateState,
			"materials.glowIntensity",
			MATERIALS_DEFAULT_GLOW_INTENSITY,
		),
	};
}

// Public API

/**
 * Create the terrain material used by this template and apply it to the
 * registered terrain material target.
 */
export async function createMaterialsLayer(
	setupContext: SetupContext,
	templateState: TemplateState,
): Promise<void> {
	createLayerGroup(templateState.materials, "materials", setupContext.scene);
	templateState.materials.terrainMaterial = await createCheckerGroundMaterial(
		setupContext.renderer,
		readMaterialsConfig(templateState),
	);

	if (templateState.materials.terrainMaterial && templateState.terrain.materialTarget) {
		applyCheckerGroundMaterial(
			templateState.terrain.materialTarget,
			templateState.materials.terrainMaterial,
		);
	}
}

/**
 * Sync the active material instance with the current material control values.
 */
export function updateMaterialsLayer(templateState: TemplateState, tickContext: TickContext): void {
	if (!templateState.materials.terrainMaterial || !templateState.terrain.materialTarget) {
		return;
	}

	updateCheckerGroundMaterial(
		templateState.materials.terrainMaterial,
		readMaterialsConfig(templateState),
	);
	applyCheckerGroundMaterial(
		templateState.terrain.materialTarget,
		templateState.materials.terrainMaterial,
	);

	const config = readMaterialsConfig(templateState);
	const mat = templateState.materials.terrainMaterial as THREE.MeshStandardMaterial;
	if (mat.emissive) {
		const pulse =
			(Math.sin((tickContext.elapsed / MATERIALS_PULSE_DURATION) * Math.PI * 2) + 1) / 2;
		const intensity = config.glowIntensity * (0.3 + 0.7 * pulse);
		mat.emissive.set(config.glowColor);
		mat.emissiveIntensity = intensity;
	}
}

/**
 * Dispose the material resources owned by this layer.
 */
export function disposeMaterialsLayer(
	templateState: TemplateState,
	scene: SetupContext["scene"],
): void {
	templateState.materials.terrainMaterial?.dispose();

	delete templateState.materials.terrainMaterial;
	disposeLayerGroup(templateState.materials, scene);
}
