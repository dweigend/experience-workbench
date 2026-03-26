import * as THREE from "three";
import { createClouds, disposeClouds, updateClouds } from "$lib/three/clouds";
import { createSky } from "$lib/three/sky";
import { TerrainManager } from "$lib/three/terrain/manager";
import { createWater } from "$lib/three/terrain/water";
import type { ExperienceState, SetupContext, TickContext } from "../types";
import {
	createMountainFlightRuntimeConfig,
	MOUNTAIN_FLIGHT,
	type MountainFlightRuntimeConfig,
} from "./config";
import { createMountainFlightPlayer } from "./player";

export interface MountainFlightState extends ExperienceState {
	player: ReturnType<typeof createMountainFlightPlayer>;
	terrain: TerrainManager;
	water: THREE.Mesh;
	skyMesh: THREE.Mesh;
	clouds: THREE.Group;
	score: number;
	cloudRebuildTimer: ReturnType<typeof setTimeout> | null;
	camera: THREE.PerspectiveCamera;
	/** Wind speed for cloud drift — updated via applySettings */
	windSpeed: number;
	/** Whether clouds drift with wind — updated via applySettings */
	cloudDriftEnabled: boolean;
	runtime: MountainFlightRuntimeConfig;
}

export async function setup(ctx: SetupContext): Promise<MountainFlightState> {
	const runtime = createMountainFlightRuntimeConfig();
	const player = createMountainFlightPlayer(runtime);
	ctx.scene.add(player.rig);

	// The Loader adds a DirectionalLight from manifest.scene — find it to configure shadows.
	// Shadow camera frustum (150×150, near 0.5, far 500) defines the area that casts shadows.
	// 1024×1024 shadow map balances quality vs Quest GPU budget.
	const sun = ctx.scene.children.find(
		(c): c is THREE.DirectionalLight => c instanceof THREE.DirectionalLight,
	);
	if (sun) {
		sun.castShadow = true;
		sun.shadow.mapSize.set(1024, 1024);
		sun.shadow.camera.left = -150;
		sun.shadow.camera.right = 150;
		sun.shadow.camera.top = 150;
		sun.shadow.camera.bottom = -150;
		sun.shadow.camera.near = 0.5;
		sun.shadow.camera.far = 500;
	}

	// Terrain
	const terrain = new TerrainManager({
		chunkSize: MOUNTAIN_FLIGHT.terrain.chunkSize,
		maxPool: MOUNTAIN_FLIGHT.terrain.maxPool,
		getHeightmapConfig: () => ({
			octaves: MOUNTAIN_FLIGHT.terrain.noise.octaves,
			amplitude: runtime.terrainAmplitude,
			frequency: runtime.terrainFrequency,
			persistence: MOUNTAIN_FLIGHT.terrain.noise.persistence,
		}),
		getRuntimeConfig: () => ({
			viewRadius: runtime.viewRadius,
			treeDensity: runtime.treeDensity,
			ringCountPerChunk: runtime.ringCountPerChunk,
		}),
		geometryConfig: {
			segments: MOUNTAIN_FLIGHT.terrain.segments,
			colors: MOUNTAIN_FLIGHT.terrain.colors,
		},
		decorationsConfig: {
			rocksPerChunk: MOUNTAIN_FLIGHT.decorations.rocksPerChunk,
			crownColors: [...MOUNTAIN_FLIGHT.decorations.crownColors],
			trunkColor: MOUNTAIN_FLIGHT.decorations.trunkColor,
			rockColor: MOUNTAIN_FLIGHT.decorations.rockColor,
		},
		ringConfig: {
			radius: MOUNTAIN_FLIGHT.rings.radius,
			tubeRadius: MOUNTAIN_FLIGHT.rings.tubeRadius,
			segments: MOUNTAIN_FLIGHT.rings.segments,
			collectDistance: MOUNTAIN_FLIGHT.rings.collectDistance,
			color: MOUNTAIN_FLIGHT.rings.color,
			collectedColor: MOUNTAIN_FLIGHT.rings.collectedColor,
			heightBase: MOUNTAIN_FLIGHT.rings.heightBase,
			heightVariation: MOUNTAIN_FLIGHT.rings.heightVariation,
			emissive: MOUNTAIN_FLIGHT.rings.emissive,
			emissiveCollected: MOUNTAIN_FLIGHT.rings.emissiveCollected,
		},
	});
	ctx.scene.add(terrain.group);
	ctx.scene.add(terrain.ringGroup);
	terrain.update(player.rig.position);

	// Water
	const water = createWater({
		size: MOUNTAIN_FLIGHT.terrain.waterSize,
		color: MOUNTAIN_FLIGHT.terrain.waterColor,
		opacity: MOUNTAIN_FLIGHT.terrain.waterOpacity,
		y: MOUNTAIN_FLIGHT.terrain.waterY,
	});
	ctx.scene.add(water);

	// Sky
	const skyMesh = createSky({
		radius: MOUNTAIN_FLIGHT.sky.radius,
		detail: MOUNTAIN_FLIGHT.sky.detail,
		colorTop: MOUNTAIN_FLIGHT.sky.colorTop,
		colorHorizon: MOUNTAIN_FLIGHT.sky.colorHorizon,
		colorBottom: MOUNTAIN_FLIGHT.sky.colorBottom,
	});
	ctx.scene.add(skyMesh);

	// Clouds
	const clouds = createClouds({
		count: MOUNTAIN_FLIGHT.clouds.count,
		spread: MOUNTAIN_FLIGHT.clouds.spread,
		heightMin: MOUNTAIN_FLIGHT.clouds.heightMin,
		heightMax: MOUNTAIN_FLIGHT.clouds.heightMax,
		blobCount: MOUNTAIN_FLIGHT.clouds.blobCount,
		blobRadius: MOUNTAIN_FLIGHT.clouds.blobRadius,
		color: MOUNTAIN_FLIGHT.clouds.color,
		opacity: MOUNTAIN_FLIGHT.clouds.opacity,
		driftSpeed: MOUNTAIN_FLIGHT.clouds.driftSpeed,
		driftDirection: MOUNTAIN_FLIGHT.clouds.driftDirection,
	});
	ctx.scene.add(clouds);

	return {
		player,
		terrain,
		water,
		skyMesh,
		clouds,
		score: 0,
		cloudRebuildTimer: null,
		// FlightPlayer owns its own camera (attached to rig) — expose it so the
		// Loader can use it as the active rendering camera for this experience.
		camera: player.camera,
		windSpeed: MOUNTAIN_FLIGHT.clouds.driftSpeed,
		cloudDriftEnabled: true,
		runtime,
	};
}

export function tick(
	state: ExperienceState,
	ctx: TickContext,
): { state: ExperienceState; outputs?: Record<string, number> } {
	const s = state as MountainFlightState;

	s.player.tick(ctx.delta);

	if (s.cloudDriftEnabled) {
		updateClouds(s.clouds, ctx.delta, s.player.rig.position, s.windSpeed);
	}

	s.score += s.terrain.update(s.player.rig.position);

	return { state: s, outputs: { score: s.score } };
}

export function dispose(state: ExperienceState, scene: THREE.Scene): void {
	const s = state as MountainFlightState;

	if (s.cloudRebuildTimer) clearTimeout(s.cloudRebuildTimer);

	s.terrain.dispose();
	disposeClouds(s.clouds);

	scene.remove(s.water);
	scene.remove(s.skyMesh);
	scene.remove(s.clouds);
	scene.remove(s.player.rig);
	scene.remove(s.terrain.group);
	scene.remove(s.terrain.ringGroup);
}
