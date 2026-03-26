export const MOUNTAIN_FLIGHT = {
	camera: {
		fov: 75,
		near: 0.1,
		far: 1000,
	},
	flight: {
		baseSpeed: 20,
		lerpAlpha: 0.15,
		rollYawMultiplier: 1.5,
		minClearance: 8,
		terrainSlowdown: 0.7,
		spawnPosition: { x: 0, y: 50, z: 0 },
	},
	rings: {
		perChunk: 2,
		radius: 6,
		tubeRadius: 0.4,
		collectDistance: 8,
		color: 0xf1c40f,
		collectedColor: 0x2ecc71,
		heightBase: 20,
		heightVariation: 30,
		emissive: 0.3,
		emissiveCollected: 0.6,
		segments: [12, 32] as [number, number],
	},
	scene: {
		background: "#87ceeb",
		fogNear: 100,
		fogFar: 500,
		fogColor: "#87ceeb",
		ambientIntensity: 0.3,
		sunIntensity: 3.0,
		sunColor: "#fff4e0",
		sunPosition: { x: 80, y: 150, z: 40 },
	},
	terrain: {
		chunkSize: 128,
		viewRadius: 2,
		maxPool: 30,
		segments: 32,
		noise: { octaves: 5, amplitude: 60, frequency: 0.005, persistence: 0.45 },
		waterY: 5,
		waterSize: 4000,
		waterColor: 0x2980b9,
		waterOpacity: 0.6,
		colors: {
			grass: 0x4caf50,
			yellow: 0xe8c840,
			orange: 0xe07030,
			rock: 0x9e9e9e,
			snow: 0xfafafa,
			bands: [10, 25, 40, 50] as [number, number, number, number],
		},
	},
	decorations: {
		treesPerChunk: 25,
		rocksPerChunk: 10,
		crownColors: [
			0xc0392b, 0xe74c3c, 0xe67e22, 0xf39c12, 0x8e44ad, 0x9b59b6, 0xd63384, 0xff6b9d, 0x27ae60,
			0x2ecc71,
		],
		trunkColor: 0x5d4037,
		rockColor: 0x7f8c8d,
	},
	clouds: {
		count: 40,
		spread: 500,
		heightMin: 150,
		heightMax: 280,
		blobCount: [4, 8] as [number, number],
		blobRadius: [10, 25] as [number, number],
		color: 0xffffff,
		opacity: 0.9,
		driftSpeed: 8,
		driftDirection: { x: 1, z: 0.3 },
	},
	sky: {
		radius: 800,
		detail: 3,
		colorTop: 0x1a6fc4,
		colorHorizon: 0xffeebb,
		colorBottom: 0x87ceeb,
	},
} as const;

export interface MountainFlightRuntimeConfig {
	baseSpeed: number;
	rollYawMultiplier: number;
	lerpAlpha: number;
	fogNear: number;
	fogFar: number;
	cloudCount: number;
	cloudDriftEnabled: boolean;
	viewRadius: number;
	sunIntensity: number;
	skyColorTop: string;
	skyColorHorizon: string;
	skyColorBottom: string;
	ringColor: string;
	sunElevation: number;
	ringCountPerChunk: number;
	terrainAmplitude: number;
	terrainFrequency: number;
	fogColor: string;
	cloudHeight: number;
	waterLevel: number;
	treeDensity: number;
	minClearance: number;
	cloudOpacity: number;
	windSpeed: number;
}

export function createMountainFlightRuntimeConfig(): MountainFlightRuntimeConfig {
	return {
		baseSpeed: MOUNTAIN_FLIGHT.flight.baseSpeed,
		rollYawMultiplier: MOUNTAIN_FLIGHT.flight.rollYawMultiplier,
		lerpAlpha: MOUNTAIN_FLIGHT.flight.lerpAlpha,
		fogNear: MOUNTAIN_FLIGHT.scene.fogNear,
		fogFar: MOUNTAIN_FLIGHT.scene.fogFar,
		cloudCount: MOUNTAIN_FLIGHT.clouds.count,
		cloudDriftEnabled: true,
		viewRadius: MOUNTAIN_FLIGHT.terrain.viewRadius,
		sunIntensity: MOUNTAIN_FLIGHT.scene.sunIntensity,
		skyColorTop: "#1a6fc4",
		skyColorHorizon: "#ffeebb",
		skyColorBottom: "#87ceeb",
		ringColor: "#f1c40f",
		sunElevation: 65,
		ringCountPerChunk: MOUNTAIN_FLIGHT.rings.perChunk,
		terrainAmplitude: MOUNTAIN_FLIGHT.terrain.noise.amplitude,
		terrainFrequency: MOUNTAIN_FLIGHT.terrain.noise.frequency,
		fogColor: "#87ceeb",
		cloudHeight: 200,
		waterLevel: MOUNTAIN_FLIGHT.terrain.waterY,
		treeDensity: MOUNTAIN_FLIGHT.decorations.treesPerChunk,
		minClearance: MOUNTAIN_FLIGHT.flight.minClearance,
		cloudOpacity: MOUNTAIN_FLIGHT.clouds.opacity,
		windSpeed: MOUNTAIN_FLIGHT.clouds.driftSpeed,
	};
}
