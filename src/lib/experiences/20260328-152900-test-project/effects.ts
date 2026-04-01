// Role: visible-layer
// Audience: user, llm
// Builder: visible
//
// Responsibility:
// Own temporary or render-stage visual effects for the fresh-start template.
//
// This file is reserved for transient effects, post-processing decisions, and
// time-bound visual overlays.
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

import { Effect, EffectComposer, EffectPass, RenderPass } from "postprocessing";
import { Uniform } from "three";

import type { ParameterDef, SetupContext, TickContext } from "../types";
import {
	createLayerGroup,
	disposeLayerGroup,
	readTemplateBoolean,
	readTemplateNumber,
	type TemplateState,
} from "./state";

// CRT Effect Shader

const crtFragmentShader = /* glsl */ `
  uniform float time;
  uniform float intensity;

  vec2 barrelDistortion(vec2 coord, float amount) {
    vec2 cc = coord - 0.5;
    float dist = dot(cc, cc);
    return coord + cc * dist * amount;
  }

  float scanline(vec2 coord, float time) {
    return sin(coord.y * 800.0 + time * 2.0) * 0.03;
  }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    if (intensity <= 0.0) {
      outputColor = inputColor;
      return;
    }

    vec2 coord = barrelDistortion(uv, 0.15 * intensity);

    if (coord.x < 0.0 || coord.x > 1.0 || coord.y < 0.0 || coord.y > 1.0) {
      outputColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    float aberration = 0.002 * intensity;
    float r = texture2D(inputBuffer, coord + vec2(aberration, 0.0)).r;
    float g = texture2D(inputBuffer, coord).g;
    float b = texture2D(inputBuffer, coord - vec2(aberration, 0.0)).b;
    vec3 color = vec3(r, g, b);

    color -= scanline(coord, time) * intensity;

    vec2 vignetteCoord = uv - 0.5;
    float vignette = 1.0 - dot(vignetteCoord, vignetteCoord) * 1.2 * intensity;
    color *= max(vignette, 0.0);

    float flicker = 1.0 + sin(time * 8.0) * 0.015 * intensity;
    color *= flicker;

    vec3 bloom = max(color - 0.7, 0.0) * 1.5 * intensity;
    color += bloom;

    float curvature = 1.0 - abs(uv.y - 0.5) * 0.08 * intensity;
    color *= curvature;

    outputColor = vec4(color, inputColor.a);
  }
`;

class CRTEffectImpl extends Effect {
	constructor({ intensity = 0.5 }: { intensity?: number } = {}) {
		super("CRTEffect", crtFragmentShader, {
			uniforms: new Map([
				["time", new Uniform(0)],
				["intensity", new Uniform(intensity)],
			]),
		});
	}
}

// State

interface EffectsState {
	composer?: import("postprocessing").EffectComposer;
	crtPass?: import("postprocessing").EffectPass;
	crtEffect?: CRTEffectImpl;
	originalRender?: (scene: import("three").Scene, camera: import("three").Camera) => void;
	enabled?: boolean;
}

// Controls

export const effectsControls: ParameterDef[] = [
	{
		default: 0,
		group: "Effects",
		id: "effects.crt",
		label: "CRT Effect",
		max: 1,
		min: 0,
		step: 1,
		type: "boolean",
	},
	{
		default: 0.5,
		group: "Effects",
		id: "effects.crtIntensity",
		label: "CRT Intensity",
		max: 1,
		min: 0,
		step: 0.01,
		type: "number",
	},
];

// Public API

export function createEffectsLayer(setupContext: SetupContext, templateState: TemplateState): void {
	const { renderer, scene, camera } = setupContext;
	const effectsState: EffectsState = {};

	const crtEffect = new CRTEffectImpl({ intensity: 0.5 });
	const renderPass = new RenderPass(scene, camera);
	const crtPass = new EffectPass(camera, crtEffect);

	const composer = new EffectComposer(renderer);
	composer.addPass(renderPass);
	composer.addPass(crtPass);

	effectsState.composer = composer;
	effectsState.crtPass = crtPass;
	effectsState.crtEffect = crtEffect;

	effectsState.originalRender = renderer.render.bind(renderer);
	renderer.render = (s: import("three").Scene, c: import("three").Camera) => {
		const enabled = readTemplateBoolean(templateState, "effects.crt", false) && crtPass.enabled;
		if (enabled) {
			const timeUniform = crtEffect.uniforms.get("time");
			const intensityUniform = crtEffect.uniforms.get("intensity");
			if (!timeUniform || !intensityUniform) {
				effectsState.originalRender?.(s, c);
				return;
			}

			timeUniform.value = performance.now() / 1000;
			intensityUniform.value = readTemplateNumber(templateState, "effects.crtIntensity", 0.5);
			composer.render();
		} else {
			effectsState.originalRender?.(s, c);
		}
	};

	(templateState.effects as unknown as EffectsState) = effectsState;
	createLayerGroup(
		templateState.effects as unknown as Parameters<typeof createLayerGroup>[0],
		"effects",
		scene,
	);
}

export function updateEffectsLayer(templateState: TemplateState, _tickContext: TickContext): void {
	const effectsState = templateState.effects as unknown as EffectsState;
	if (!effectsState.crtPass) return;

	const enabled = readTemplateBoolean(templateState, "effects.crt", false);
	effectsState.crtPass.enabled = enabled;
}

export function disposeEffectsLayer(
	templateState: TemplateState,
	scene: SetupContext["scene"],
): void {
	const effectsState = templateState.effects as unknown as EffectsState;
	if (effectsState.crtEffect) {
		effectsState.crtEffect.dispose();
	}
	if (effectsState.composer) {
		effectsState.composer.dispose();
	}
	if (effectsState.originalRender && effectsState.crtPass) {
		effectsState.crtPass.enabled = false;
	}
	disposeLayerGroup(
		templateState.effects as unknown as Parameters<typeof disposeLayerGroup>[0],
		scene,
	);
}
