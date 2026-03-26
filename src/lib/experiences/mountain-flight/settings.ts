import * as THREE from "three";
import { createClouds, disposeClouds } from "$lib/three/clouds";
import { updateSkyColors } from "$lib/three/sky";
import type { ExperienceState } from "../types";
import { MOUNTAIN_FLIGHT } from "./config";
import type { MountainFlightState } from "./scene";

/**
 * Map a parameter change to scene object updates.
 *
 * Each case receives the new `value` directly — no global runtimeConfig.
 * For multi-key parameters (sky colors) we read current values from
 * the scene objects themselves so only the changed key needs to arrive.
 */
export function applySettings(
	id: string,
	value: number | boolean | string,
	state: ExperienceState,
	scene: THREE.Scene,
): void {
	const s = state as MountainFlightState;

	const sun = scene.children.find(
		(c): c is THREE.DirectionalLight => c instanceof THREE.DirectionalLight,
	);

	switch (id) {
		// ── Flight ──────────────────────────────────────
		// These mutate FlightPlayer properties directly — tick() reads them each frame
		case "baseSpeed":
			s.player.baseSpeed = value as number;
			s.runtime.baseSpeed = value as number;
			break;

		case "rollYawMultiplier":
			s.player.rollYawMultiplier = value as number;
			s.runtime.rollYawMultiplier = value as number;
			break;

		case "lerpAlpha":
			s.player.lerpAlpha = value as number;
			s.runtime.lerpAlpha = value as number;
			break;

		case "minClearance":
			s.player.minClearance = value as number;
			s.runtime.minClearance = value as number;
			break;

		// ── Fog ──────────────────────────────────────────
		case "fogNear":
			s.runtime.fogNear = value as number;
			if (scene.fog instanceof THREE.Fog) scene.fog.near = value as number;
			break;

		case "fogFar":
			s.runtime.fogFar = value as number;
			if (scene.fog instanceof THREE.Fog) scene.fog.far = value as number;
			break;

		case "fogColor":
			s.runtime.fogColor = value as string;
			if (scene.fog instanceof THREE.Fog) {
				scene.fog.color.set(value as string);
			}
			break;

		// ── Sun ──────────────────────────────────────────
		case "sunIntensity":
			s.runtime.sunIntensity = value as number;
			if (sun) sun.intensity = value as number;
			break;

		case "sunElevation":
			s.runtime.sunElevation = value as number;
			if (sun) {
				// Convert elevation angle (degrees) to radians, then place the sun
				// on a circular arc at distance 170 units. x=80 offsets the sun sideways.
				const elevRad = ((value as number) * Math.PI) / 180;
				const dist = 170;
				sun.position.set(80, Math.sin(elevRad) * dist, Math.cos(elevRad) * dist);
			}
			break;

		// ── Sky colors ──────────────────────────────────
		// Sky has 3 coupled colors. We read current colors from the mesh's
		// userData and only override the one that changed.
		case "skyColorTop":
		case "skyColorHorizon":
		case "skyColorBottom": {
			if (id === "skyColorTop") s.runtime.skyColorTop = value as string;
			if (id === "skyColorHorizon") s.runtime.skyColorHorizon = value as string;
			if (id === "skyColorBottom") s.runtime.skyColorBottom = value as string;
			const ud = s.skyMesh.userData;
			if (id === "skyColorTop") ud.skyColorTop = value;
			if (id === "skyColorHorizon") ud.skyColorHorizon = value;
			if (id === "skyColorBottom") ud.skyColorBottom = value;
			updateSkyColors(
				s.skyMesh,
				(ud.skyColorTop as string) ?? "#1a6fc4",
				(ud.skyColorHorizon as string) ?? "#ffeebb",
				(ud.skyColorBottom as string) ?? "#87ceeb",
			);
			break;
		}

		// ── Ring colors ─────────────────────────────────
		case "ringColor":
			s.runtime.ringColor = value as string;
			s.terrain.updateRingColors(value as string);
			break;

		// ── Water level ─────────────────────────────────
		case "waterLevel":
			s.runtime.waterLevel = value as number;
			s.water.position.y = value as number;
			break;

		// ── Terrain rebuild ─────────────────────────────
		case "terrainAmplitude":
			s.runtime.terrainAmplitude = value as number;
			s.terrain.rebuildAllChunks();
			break;

		case "terrainFrequency":
			s.runtime.terrainFrequency = value as number;
			s.terrain.rebuildAllChunks();
			break;

		// ── Cloud opacity ───────────────────────────────
		case "cloudOpacity":
			s.runtime.cloudOpacity = value as number;
			s.clouds.traverse((child) => {
				if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
					child.material.opacity = value as number;
				}
			});
			break;

		// ── Cloud rebuild (debounced 500ms) ────────────────
		// Cloud count/height changes require a full rebuild (dispose + recreate).
		// Debounced to 500ms so rapid slider drags don't spam GPU allocations.
		// We stash the latest values in userData as a mini-store between ticks.
		case "cloudCount":
		case "cloudHeight": {
			if (id === "cloudCount") s.runtime.cloudCount = value as number;
			if (id === "cloudHeight") s.runtime.cloudHeight = value as number;
			if (id === "cloudCount") s.clouds.userData.count = value;
			if (id === "cloudHeight") s.clouds.userData.height = value;
			if (s.cloudRebuildTimer) clearTimeout(s.cloudRebuildTimer);
			s.cloudRebuildTimer = setTimeout(() => {
				const count = (s.clouds.userData.count as number) ?? MOUNTAIN_FLIGHT.clouds.count;
				const height = (s.clouds.userData.height as number) ?? 200;
				disposeClouds(s.clouds);
				scene.remove(s.clouds);
				s.clouds = createClouds({
					count,
					heightMin: height - 50,
					heightMax: height + 50,
					spread: MOUNTAIN_FLIGHT.clouds.spread,
					blobCount: MOUNTAIN_FLIGHT.clouds.blobCount,
					blobRadius: MOUNTAIN_FLIGHT.clouds.blobRadius,
					color: MOUNTAIN_FLIGHT.clouds.color,
					opacity: s.runtime.cloudOpacity,
					driftSpeed: s.runtime.windSpeed,
					driftDirection: MOUNTAIN_FLIGHT.clouds.driftDirection,
				});
				scene.add(s.clouds);
				s.cloudRebuildTimer = null;
			}, 500);
			break;
		}

		// ── Cloud drift toggle ──────────────────────────
		case "cloudDriftEnabled":
			s.runtime.cloudDriftEnabled = value as boolean;
			s.cloudDriftEnabled = value as boolean;
			break;

		// ── Wind speed (read by tick via state) ─────────
		case "windSpeed":
			s.runtime.windSpeed = value as number;
			s.windSpeed = value as number;
			break;

		case "viewRadius":
			s.runtime.viewRadius = value as number;
			break;

		case "ringCountPerChunk":
			s.runtime.ringCountPerChunk = value as number;
			s.terrain.rebuildAllChunks();
			break;

		case "treeDensity":
			s.runtime.treeDensity = value as number;
			s.terrain.rebuildAllChunks();
			break;

		default:
			break;
	}
}
