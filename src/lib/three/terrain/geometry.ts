import * as THREE from "three";
import { getHeight, type HeightmapConfig } from "./heightmap";

export interface TerrainGeometryConfig {
	segments?: number;
	colors?: {
		grass: number;
		yellow: number;
		orange: number;
		rock: number;
		snow: number;
		bands: [number, number, number, number];
	};
}

const DEFAULTS: Required<TerrainGeometryConfig> = {
	segments: 32,
	colors: {
		grass: 0x4caf50,
		yellow: 0xe8c840,
		orange: 0xe07030,
		rock: 0x9e9e9e,
		snow: 0xfafafa,
		bands: [10, 25, 40, 50],
	},
};

function heightColor(
	y: number,
	temp: THREE.Color,
	colors: Required<TerrainGeometryConfig>["colors"],
): THREE.Color {
	const colorGrass = new THREE.Color(colors.grass);
	const colorYellow = new THREE.Color(colors.yellow);
	const colorOrange = new THREE.Color(colors.orange);
	const colorRock = new THREE.Color(colors.rock);
	const colorSnow = new THREE.Color(colors.snow);
	const [band1, band2, band3, band4] = colors.bands;

	if (y < band1) return temp.copy(colorGrass);
	if (y < band2) return temp.copy(colorGrass).lerp(colorYellow, (y - band1) / (band2 - band1));
	if (y < band3) return temp.copy(colorYellow).lerp(colorOrange, (y - band2) / (band3 - band2));
	if (y < band4) return temp.copy(colorOrange).lerp(colorRock, (y - band3) / (band4 - band3));
	return temp.copy(colorRock).lerp(colorSnow, Math.min((y - band4) / 15, 1));
}

/**
 * Create a terrain chunk BufferGeometry with heightmap displacement and vertex colors.
 *
 * @param chunkX - Chunk grid X index (world offset = chunkX * size)
 * @param chunkZ - Chunk grid Z index (world offset = chunkZ * size)
 * @param size - World size of the chunk (also segment count = size)
 * @param config - Heightmap noise parameters
 */
export function createTerrainGeometry(
	chunkX: number,
	chunkZ: number,
	size: number,
	config: HeightmapConfig,
	geometryConfig?: TerrainGeometryConfig,
): THREE.BufferGeometry {
	const c = {
		...DEFAULTS,
		...geometryConfig,
		colors: { ...DEFAULTS.colors, ...geometryConfig?.colors },
	};
	const geo = new THREE.PlaneGeometry(size, size, c.segments, c.segments);
	geo.rotateX(-Math.PI / 2);

	const pos = geo.attributes.position;
	const colors = new Float32Array(pos.count * 3);
	const temp = new THREE.Color();
	const worldOffsetX = chunkX * size;
	const worldOffsetZ = chunkZ * size;

	for (let i = 0; i < pos.count; i++) {
		const wx = pos.getX(i) + worldOffsetX;
		const wz = pos.getZ(i) + worldOffsetZ;
		const h = getHeight(wx, wz, config);
		pos.setY(i, h);

		heightColor(h, temp, c.colors);
		colors[i * 3] = temp.r;
		colors[i * 3 + 1] = temp.g;
		colors[i * 3 + 2] = temp.b;
	}

	geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
	geo.computeVertexNormals();

	return geo;
}
