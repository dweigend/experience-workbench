// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own the visible sky layer of the fresh-start template.
//
// This file is the primary visible editing surface for the celestial backdrop:
// sky color, sky dome ownership, and backdrop-follow behavior. It may read the
// camera position or light direction, but it does not own physical light
// objects, fog, or material logic. The goal is one clearly readable sky file,
// not a mixed environment catch-all.
//
// Owns:
// - sky controls
// - sky mesh lifecycle
//
// Must not own:
// - real light objects
// - fog state
// - material implementation

// Imports

import * as THREE from "three";

import type { ParameterDef, SetupContext, TickContext } from "../types";
import { createLayerGroup, disposeLayerGroup, type TemplateState } from "./state";

// Constants

const SKY_DEFAULT_RADIUS = 1600;
const SKY_DEFAULT_TINT = "#ff0000";

// Controls

/**
 * Builder-visible sky controls owned by this layer.
 */
export const skyControls: ParameterDef[] = [
	{
		default: SKY_DEFAULT_TINT,
		group: "Sky",
		icon: "Palette",
		id: "sky.tint",
		label: "Sky Tint",
		max: 1,
		min: 0,
		step: 1,
		type: "color",
	},
];

// Public API

/**
 * Create the visible sky dome for this template instance.
 */
export function createSkyLayer(setupContext: SetupContext, templateState: TemplateState): void {
	const skyLayerGroup = createLayerGroup(templateState.sky, "sky", setupContext.scene);
	const geometry = new THREE.SphereGeometry(SKY_DEFAULT_RADIUS, 32, 24);
	applySkyGradient(geometry);
	const skyMesh = new THREE.Mesh(
		geometry,
		new THREE.MeshBasicMaterial({
			vertexColors: true,
			fog: false,
			side: THREE.BackSide,
		}),
	);

	skyMesh.name = "template:sky-dome";
	skyLayerGroup.add(skyMesh);
	templateState.sky.mesh = skyMesh;
}

/**
 * Apply a vertical gradient from deep blue (top) to warm yellow (horizon).
 */
function applySkyGradient(geometry: THREE.SphereGeometry): void {
	const positions = geometry.attributes.position;
	const colors = new Float32Array(positions.count * 3);
	const topColor = new THREE.Color("#4A90D9");
	const horizonColor = new THREE.Color("#F5D76E");

	for (let i = 0; i < positions.count; i++) {
		const y = positions.getY(i);
		const t = THREE.MathUtils.clamp((y + SKY_DEFAULT_RADIUS) / (2 * SKY_DEFAULT_RADIUS), 0, 1);
		const color = topColor.clone().lerp(horizonColor, t);
		colors[i * 3] = color.r;
		colors[i * 3 + 1] = color.g;
		colors[i * 3 + 2] = color.b;
	}

	geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

/**
 * Keep the sky dome centered around the active camera.
 */
export function updateSkyLayer(templateState: TemplateState, tickContext: TickContext): void {
	if (!templateState.sky.mesh) {
		return;
	}

	const followPosition = templateState.player?.rig.position ?? tickContext.camera.position;
	templateState.sky.mesh.position.copy(followPosition);
}

/**
 * Dispose the sky mesh and unregister the layer group.
 */
export function disposeSkyLayer(templateState: TemplateState, scene: SetupContext["scene"]): void {
	if (templateState.sky.mesh) {
		templateState.sky.mesh.geometry.dispose();

		if (templateState.sky.mesh.material instanceof THREE.Material) {
			templateState.sky.mesh.material.dispose();
		}
	}

	delete templateState.sky.mesh;
	disposeLayerGroup(templateState.sky, scene);
}
