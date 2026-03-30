// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own the physical light rig of the fresh-start template.
//
// This file is the primary visible editing surface for ambient light, sun
// light, and shadow-capable light setup. It owns actual `THREE.Light` objects,
// not the visual sky dome or fog medium. The light rig is intentionally small
// in the first pass so the template keeps one readable lighting file.
//
// Owns:
// - light controls
// - ambient light lifecycle
// - sun light lifecycle
//
// Must not own:
// - sky visuals
// - fog values
// - material behavior

// Imports

import * as THREE from "three";

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
	createLayerGroup,
	disposeLayerGroup,
	readTemplateNumber,
	type TemplateLightsState,
	type TemplateState,
} from "./state";

// Constants

const LIGHTS_DEFAULT_AMBIENT_INTENSITY = 0.45;
const LIGHTS_DEFAULT_SUN_INTENSITY = 1.4;
const LIGHTS_DEFAULT_SUN_COLOR = "#fff2c2";
const LIGHTS_DEFAULT_SUN_POSITION = new THREE.Vector3(120, 180, 40);

const THUNDER_STROBE_MIN_INTENSITY = 0;
const THUNDER_STROBE_MAX_INTENSITY = 100;
const THUNDER_FLASH_DURATION_MS = 150;
const THUNDER_FLASH_COOLDOWN_MS = 50;

// Controls

/**
 * Builder-visible light controls owned by this layer.
 */
export const lightsControls: ParameterDef[] = [
	{
		default: LIGHTS_DEFAULT_AMBIENT_INTENSITY,
		group: "Lights",
		icon: "LampDesk",
		id: "lights.ambientIntensity",
		label: "Ambient",
		max: 2,
		min: 0,
		step: 0.05,
	},
	{
		default: LIGHTS_DEFAULT_SUN_INTENSITY,
		group: "Lights",
		icon: "Sun",
		id: "lights.sunIntensity",
		label: "Sun Intensity",
		max: 3,
		min: 0,
		step: 0.1,
	},
];

interface ThunderStrobeState {
	strobeLight: THREE.PointLight | null;
	isFlashing: boolean;
	flashEndTime: number;
	lastFlickerTime: number;
	flickerInterval: number;
	group: THREE.Group | null;
}

function createThunderStrobeState(): ThunderStrobeState {
	return {
		strobeLight: null,
		isFlashing: false,
		flashEndTime: 0,
		lastFlickerTime: 0,
		flickerInterval: 0,
		group: null,
	};
}

type ExtendedLightsState = TemplateLightsState & {
	thunderStrobe?: ThunderStrobeState;
};

function getExtendedLights(state: TemplateState): ExtendedLightsState {
	return state.lights as ExtendedLightsState;
}

// Public API

/**
 * Create the ambient and sun lights owned by this template instance.
 */
export function createLightsLayer(setupContext: SetupContext, templateState: TemplateState): void {
	const lightsLayerGroup = createLayerGroup(templateState.lights, "lights", setupContext.scene);
	const templateAmbientLight = new THREE.AmbientLight(
		0xffffff,
		readTemplateNumber(templateState, "lights.ambientIntensity", LIGHTS_DEFAULT_AMBIENT_INTENSITY),
	);
	const sunLight = new THREE.DirectionalLight(
		LIGHTS_DEFAULT_SUN_COLOR,
		readTemplateNumber(templateState, "lights.sunIntensity", LIGHTS_DEFAULT_SUN_INTENSITY),
	);

	sunLight.castShadow = true;
	sunLight.position.copy(LIGHTS_DEFAULT_SUN_POSITION);
	sunLight.shadow.mapSize.set(1024, 1024);

	lightsLayerGroup.add(templateAmbientLight);
	lightsLayerGroup.add(sunLight);
	templateState.lights.ambientLight = templateAmbientLight;
	templateState.lights.sunLight = sunLight;

	getExtendedLights(templateState).thunderStrobe = createThunderStrobeState();
}

/**
 * Create the thunder strobe point light for lightning effects.
 */
export function createThunderStrobe(
	setupContext: SetupContext,
	templateState: TemplateState,
): void {
	const thunderStrobe = getExtendedLights(templateState).thunderStrobe;
	if (!thunderStrobe) return;

	const group = new THREE.Group();
	group.name = "template:thunderStrobe";
	thunderStrobe.group = group;

	const strobeLight = new THREE.PointLight(0xffffff, 0);
	strobeLight.position.set(0, 200, 0);
	group.add(strobeLight);
	thunderStrobe.strobeLight = strobeLight;

	setupContext.scene.add(group);
}

/**
 * Trigger a thunder flash with high intensity burst.
 */
export function triggerThunderFlash(
	templateState: TemplateState,
	durationMs: number = THUNDER_FLASH_DURATION_MS,
): void {
	const thunderStrobe = getExtendedLights(templateState).thunderStrobe;
	if (!thunderStrobe || !thunderStrobe.strobeLight) return;

	const now = Date.now();
	if (thunderStrobe.isFlashing && thunderStrobe.flashEndTime > now) return;

	thunderStrobe.isFlashing = true;
	thunderStrobe.flashEndTime = now + durationMs;
	thunderStrobe.strobeLight.intensity = THUNDER_STROBE_MAX_INTENSITY;
}

/**
 * Sync light intensities with the current runtime control values.
 */
export function updateLightsLayer(templateState: TemplateState, _tickContext: TickContext): void {
	if (templateState.lights.ambientLight) {
		templateState.lights.ambientLight.intensity = readTemplateNumber(
			templateState,
			"lights.ambientIntensity",
			LIGHTS_DEFAULT_AMBIENT_INTENSITY,
		);
	}

	if (templateState.lights.sunLight) {
		templateState.lights.sunLight.intensity = readTemplateNumber(
			templateState,
			"lights.sunIntensity",
			LIGHTS_DEFAULT_SUN_INTENSITY,
		);
	}

	const thunderStrobe = getExtendedLights(templateState).thunderStrobe;
	if (!thunderStrobe || !thunderStrobe.strobeLight) return;

	const now = Date.now();

	if (thunderStrobe.isFlashing) {
		if (now >= thunderStrobe.flashEndTime) {
			thunderStrobe.isFlashing = false;
			thunderStrobe.strobeLight.intensity = THUNDER_STROBE_MIN_INTENSITY;
		} else {
			const flickerChance = Math.random();
			if (flickerChance > 0.7) {
				const randomIntensity =
					THUNDER_STROBE_MIN_INTENSITY +
					Math.random() * (THUNDER_STROBE_MAX_INTENSITY - THUNDER_STROBE_MIN_INTENSITY) * 0.5;
				thunderStrobe.strobeLight.intensity = randomIntensity;
			}
		}
	} else {
		const flickerDuration = 20 + Math.random() * 60;
		if (now - thunderStrobe.lastFlickerTime > flickerDuration) {
			if (Math.random() > 0.92) {
				const flickerIntensity = 5 + Math.random() * 25;
				thunderStrobe.strobeLight.intensity = flickerIntensity;
				thunderStrobe.lastFlickerTime = now;
			} else {
				thunderStrobe.strobeLight.intensity = THUNDER_STROBE_MIN_INTENSITY;
			}
		}
	}
}

/**
 * Remove the light references owned by this layer and unregister the group.
 */
export function disposeLightsLayer(
	templateState: TemplateState,
	scene: SetupContext["scene"],
): void {
	delete templateState.lights.ambientLight;
	delete templateState.lights.sunLight;

	const thunderStrobe = getExtendedLights(templateState).thunderStrobe;
	if (thunderStrobe?.group) {
		scene.remove(thunderStrobe.group);
		thunderStrobe.group = null;
		thunderStrobe.strobeLight = null;
	}
	delete getExtendedLights(templateState).thunderStrobe;

	disposeLayerGroup(templateState.lights, scene);
}
