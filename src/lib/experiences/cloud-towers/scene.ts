import * as THREE from "three";
import { FlightPlayer } from "$lib/three/player";
import { createPostFXPipeline, type PostFXPipeline } from "$lib/three/postfx-pipeline";
import { seededRandom } from "$lib/three/random";
import { createStarfield, updateStarfield } from "$lib/three/starfield";
import type { ExperienceState, SetupContext, TickContext } from "../types";

// ── Constants ────────────────────────────────────────────────────────────

const CHUNK_SIZE = 80;
const GRID_CELLS = 10;
const CELL_SIZE = CHUNK_SIZE / GRID_CELLS;
const VIEW_RADIUS = 2;
const MAX_POINTS = 1_500_000;
const DENSITY = 0.7;
const SEED = 7;

const MIN_HEIGHT = 20;
const MAX_HEIGHT_DEFAULT = 120;
const MIN_WIDTH = 4;
const MAX_WIDTH = 12;
const POINTS_PER_BUILDING_DEFAULT = 2500;

const HIDDEN_Y = -9999;
const HIDDEN_BIRTH = 99999;

// ── Shaders ──────────────────────────────────────────────────────────────

const TOWER_VERT = /* glsl */ `
uniform float uTime;
uniform float uGrowthSpeed;
uniform float uPointSize;
uniform float uFogNear;
uniform float uFogFar;

attribute float aFinalY;
attribute float aBirthTime;

varying float vBrightness;
varying float vFogFactor;
varying float vHeightNorm;

void main() {
  float age = clamp((uTime - aBirthTime) * uGrowthSpeed, 0.0, 1.0);
  float growFactor = age * age;

  vec3 pos = position;
  pos.y = mix(0.0, aFinalY, growFactor);

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  float dist = -mvPos.z;

  gl_Position = projectionMatrix * mvPos;
  gl_PointSize = uPointSize * (300.0 / dist);

  vBrightness = growFactor;
  vFogFactor = smoothstep(uFogNear, uFogFar, dist);
  vHeightNorm = aFinalY / ${MAX_HEIGHT_DEFAULT.toFixed(1)};
}
`;

const TOWER_FRAG = /* glsl */ `
uniform float uBrightness;
uniform vec3 uFogColor;

varying float vBrightness;
varying float vFogFactor;
varying float vHeightNorm;

// IQ cosine palette: a + b * cos(2π(c*t + d))
vec3 cosinePalette(float t) {
  vec3 a = vec3(0.5, 0.5, 0.6);
  vec3 b = vec3(0.5, 0.5, 0.4);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.0, 0.1, 0.2);
  return a + b * cos(6.28318 * (c * t + d));
}

void main() {
  float dist = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.3, 0.5, dist);

  vec3 color = cosinePalette(vHeightNorm) * uBrightness;
  color = mix(color, uFogColor, vFogFactor);

  float finalAlpha = alpha * (1.0 - vFogFactor) * vBrightness;
  gl_FragColor = vec4(color, finalAlpha);
}
`;

// ── Types ────────────────────────────────────────────────────────────────

interface BuildingDef {
	x: number;
	z: number;
	width: number;
	depth: number;
	height: number;
}

interface ChunkData {
	buildings: BuildingDef[];
	birthTime: number;
}

interface CityChunkManager {
	active: Map<string, ChunkData>;
	lastCX: number;
	lastCZ: number;
	dirty: boolean;
}

export interface CloudTowersState extends ExperienceState {
	player: FlightPlayer;
	camera: THREE.PerspectiveCamera;
	points: THREE.Points;
	geometry: THREE.BufferGeometry;
	material: THREE.ShaderMaterial;
	starfield: THREE.Points;
	postfx: PostFXPipeline;
	chunks: CityChunkManager;
	activePointCount: number;
	growthSpeed: number;
	pointDensity: number;
	buildingMaxHeight: number;
}

// ── Chunk Key ────────────────────────────────────────────────────────────

function chunkKey(cx: number, cz: number): string {
	return `${cx},${cz}`;
}

// ── Building Generation ──────────────────────────────────────────────────

function generateChunkBuildings(
	cx: number,
	cz: number,
	maxHeight: number,
	birthTime: number,
): ChunkData {
	const baseX = cx * CHUNK_SIZE;
	const baseZ = cz * CHUNK_SIZE;
	const buildings: BuildingDef[] = [];

	for (let gx = 0; gx < GRID_CELLS; gx++) {
		for (let gz = 0; gz < GRID_CELLS; gz++) {
			const cellSeed = SEED + cx * 7919 + cz * 6271 + gx * 131 + gz * 97;
			if (seededRandom(cellSeed) > DENSITY) continue;

			const width = MIN_WIDTH + seededRandom(cellSeed + 1) * (MAX_WIDTH - MIN_WIDTH);
			const depth = MIN_WIDTH + seededRandom(cellSeed + 2) * (MAX_WIDTH - MIN_WIDTH);
			const hf = seededRandom(cellSeed + 3);

			buildings.push({
				x:
					baseX + (gx + 0.5) * CELL_SIZE + (seededRandom(cellSeed + 4) - 0.5) * (CELL_SIZE - width),
				z:
					baseZ + (gz + 0.5) * CELL_SIZE + (seededRandom(cellSeed + 5) - 0.5) * (CELL_SIZE - depth),
				width,
				depth,
				height: MIN_HEIGHT + hf * hf * (maxHeight - MIN_HEIGHT),
			});
		}
	}

	return { buildings, birthTime };
}

// ── Building → Point Cloud ───────────────────────────────────────────────

function generateBuildingPoints(
	b: BuildingDef,
	pointCount: number,
	seedOffset: number,
	outPos: Float32Array,
	outFinalY: Float32Array,
	start: number,
): number {
	const halfW = b.width / 2;
	const halfD = b.depth / 2;

	const wallFront = b.width * b.height;
	const wallSide = b.depth * b.height;
	const roof = b.width * b.depth;
	const totalArea = 2 * wallFront + 2 * wallSide + roof;

	let written = 0;

	for (let i = 0; i < pointCount && start + written < MAX_POINTS; i++) {
		const area = seededRandom(seedOffset + i) * totalArea;
		const idx = (start + written) * 3;

		const u = seededRandom(seedOffset + i * 3 + 1);
		const v = seededRandom(seedOffset + i * 3 + 2);
		const eu = u ** 0.5 * (seededRandom(seedOffset + i * 5) > 0.5 ? 1 : -1) * 0.5 + 0.5;
		const ev = v ** 0.5 * (seededRandom(seedOffset + i * 5 + 1) > 0.5 ? 1 : -1) * 0.5 + 0.5;
		const py = ev * b.height;

		if (area < wallFront) {
			outPos[idx] = b.x + (eu - 0.5) * b.width;
			outPos[idx + 1] = py;
			outPos[idx + 2] = b.z + halfD;
		} else if (area < wallFront + wallSide) {
			outPos[idx] = b.x + halfW;
			outPos[idx + 1] = py;
			outPos[idx + 2] = b.z + (eu - 0.5) * b.depth;
		} else if (area < 2 * wallFront + wallSide) {
			outPos[idx] = b.x + (eu - 0.5) * b.width;
			outPos[idx + 1] = py;
			outPos[idx + 2] = b.z - halfD;
		} else if (area < 2 * wallFront + 2 * wallSide) {
			outPos[idx] = b.x - halfW;
			outPos[idx + 1] = py;
			outPos[idx + 2] = b.z + (eu - 0.5) * b.depth;
		} else {
			outPos[idx] = b.x + (eu - 0.5) * b.width;
			outPos[idx + 1] = b.height;
			outPos[idx + 2] = b.z + (ev - 0.5) * b.depth;
		}

		outFinalY[start + written] = outPos[idx + 1];
		written++;
	}

	return written;
}

// ── Chunk Manager ────────────────────────────────────────────────────────

function createCityChunkManager(): CityChunkManager {
	return { active: new Map(), lastCX: Number.NaN, lastCZ: Number.NaN, dirty: true };
}

function updateCityChunks(
	mgr: CityChunkManager,
	playerX: number,
	playerZ: number,
	maxHeight: number,
	elapsed: number,
): void {
	const cx = Math.floor(playerX / CHUNK_SIZE);
	const cz = Math.floor(playerZ / CHUNK_SIZE);

	if (cx === mgr.lastCX && cz === mgr.lastCZ) return;
	mgr.lastCX = cx;
	mgr.lastCZ = cz;

	const needed = new Set<string>();
	for (let dx = -VIEW_RADIUS; dx <= VIEW_RADIUS; dx++) {
		for (let dz = -VIEW_RADIUS; dz <= VIEW_RADIUS; dz++) {
			needed.add(chunkKey(cx + dx, cz + dz));
		}
	}

	for (const key of mgr.active.keys()) {
		if (!needed.has(key)) {
			mgr.active.delete(key);
			mgr.dirty = true;
		}
	}

	for (let dx = -VIEW_RADIUS; dx <= VIEW_RADIUS; dx++) {
		for (let dz = -VIEW_RADIUS; dz <= VIEW_RADIUS; dz++) {
			const key = chunkKey(cx + dx, cz + dz);
			if (!mgr.active.has(key)) {
				mgr.active.set(key, generateChunkBuildings(cx + dx, cz + dz, maxHeight, elapsed));
				mgr.dirty = true;
			}
		}
	}
}

// ── Rebuild Point Buffer ─────────────────────────────────────────────────

function rebuildPointBuffer(
	mgr: CityChunkManager,
	geometry: THREE.BufferGeometry,
	pointDensity: number,
): number {
	if (!mgr.dirty) return -1;
	mgr.dirty = false;

	const positions = geometry.attributes.position.array as Float32Array;
	const finalY = geometry.attributes.aFinalY.array as Float32Array;
	const birthTimes = geometry.attributes.aBirthTime.array as Float32Array;

	let offset = 0;

	for (const [key, chunk] of mgr.active) {
		const [cx, cz] = key.split(",").map(Number);
		const chunkSeed = SEED + cx * 9973 + cz * 8191;

		for (let b = 0; b < chunk.buildings.length && offset < MAX_POINTS; b++) {
			const count = generateBuildingPoints(
				chunk.buildings[b],
				Math.round(pointDensity),
				chunkSeed + b * 500,
				positions,
				finalY,
				offset,
			);
			for (let i = 0; i < count; i++) birthTimes[offset + i] = chunk.birthTime;
			offset += count;
		}
		if (offset >= MAX_POINTS) break;
	}

	for (let i = offset; i < MAX_POINTS; i++) {
		positions[i * 3] = 0;
		positions[i * 3 + 1] = HIDDEN_Y;
		positions[i * 3 + 2] = 0;
		finalY[i] = HIDDEN_Y;
		birthTimes[i] = HIDDEN_BIRTH;
	}

	geometry.attributes.position.needsUpdate = true;
	geometry.attributes.aFinalY.needsUpdate = true;
	geometry.attributes.aBirthTime.needsUpdate = true;

	return offset;
}

// ── Setup ────────────────────────────────────────────────────────────────

export async function setup(ctx: SetupContext): Promise<CloudTowersState> {
	const fogColor = new THREE.Color(0x0a0a1a);

	const player = new FlightPlayer({
		fov: 75,
		near: 0.1,
		far: 800,
		spawnPosition: { x: 0, y: 90, z: 0 },
		baseSpeed: 10,
	});
	player.lerpAlpha = 0.1;
	player.rollYawMultiplier = 0.8;
	player.minClearance = -Infinity;
	ctx.scene.add(player.rig);

	const positions = new Float32Array(MAX_POINTS * 3);
	const finalY = new Float32Array(MAX_POINTS);
	const birthTimes = new Float32Array(MAX_POINTS).fill(HIDDEN_BIRTH);

	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
	geometry.setAttribute("aFinalY", new THREE.BufferAttribute(finalY, 1));
	geometry.setAttribute("aBirthTime", new THREE.BufferAttribute(birthTimes, 1));

	const material = new THREE.ShaderMaterial({
		vertexShader: TOWER_VERT,
		fragmentShader: TOWER_FRAG,
		uniforms: {
			uTime: { value: 0 },
			uGrowthSpeed: { value: 0.8 },
			uPointSize: { value: 1.5 },
			uFogNear: { value: 60 },
			uFogFar: { value: 300 },
			uFogColor: { value: fogColor },
			uBrightness: { value: 1.0 },
		},
		transparent: true,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
	});

	const points = new THREE.Points(geometry, material);
	points.frustumCulled = false;
	ctx.scene.add(points);

	const starfield = createStarfield({
		count: 2000,
		radius: 500,
		minSize: 0.3,
		maxSize: 1.5,
		color: 0xffffff,
		twinkleSpeed: 0.5,
	});
	ctx.scene.add(starfield);

	const postfx = createPostFXPipeline(ctx.renderer, ctx.scene, player.camera, {
		bloom: { intensity: 1.5, luminanceThreshold: 0.2, luminanceSmoothing: 0.5 },
		filmGrain: { opacity: 0.08 },
		vignette: { offset: 0.3, darkness: 0.6 },
	});

	const chunks = createCityChunkManager();
	updateCityChunks(chunks, 0, 0, MAX_HEIGHT_DEFAULT, 0);
	const activePointCount = rebuildPointBuffer(chunks, geometry, POINTS_PER_BUILDING_DEFAULT);

	return {
		player,
		camera: player.camera,
		points,
		geometry,
		material,
		starfield,
		postfx,
		chunks,
		activePointCount: Math.max(activePointCount, 0),
		growthSpeed: 0.8,
		pointDensity: POINTS_PER_BUILDING_DEFAULT,
		buildingMaxHeight: MAX_HEIGHT_DEFAULT,
	};
}

// ── Tick ──────────────────────────────────────────────────────────────────

export function tick(
	state: ExperienceState,
	ctx: TickContext,
): { state: ExperienceState; outputs?: Record<string, number> } {
	const s = state as CloudTowersState;

	s.player.tick(ctx.delta);
	const pos = s.player.rig.position;

	updateCityChunks(s.chunks, pos.x, pos.z, s.buildingMaxHeight, ctx.elapsed);
	const count = rebuildPointBuffer(s.chunks, s.geometry, s.pointDensity);
	if (count >= 0) s.activePointCount = count;

	s.material.uniforms.uTime.value = ctx.elapsed;

	s.starfield.position.copy(pos);
	updateStarfield(s.starfield, ctx.elapsed);

	return { state: s };
}

// ── Dispose ──────────────────────────────────────────────────────────────

export function dispose(state: ExperienceState, scene: THREE.Scene): void {
	const s = state as CloudTowersState;

	scene.remove(s.points);
	scene.remove(s.starfield);
	scene.remove(s.player.rig);

	s.geometry.dispose();
	s.material.dispose();
	s.starfield.geometry.dispose();
	(s.starfield.material as THREE.Material).dispose();
	s.postfx.dispose();
}
