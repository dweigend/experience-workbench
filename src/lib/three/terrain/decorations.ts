import * as THREE from "three";
import { seededRandom2D as seededRandom } from "../random";
import { DEFAULT_HEIGHTMAP, getHeight, type HeightmapConfig } from "./heightmap";

export interface TerrainDecorationsConfig {
	chunkSize?: number;
	treesPerChunk?: number;
	rocksPerChunk?: number;
	crownColors?: number[];
	trunkColor?: number;
	rockColor?: number;
}

const DEFAULTS: Required<TerrainDecorationsConfig> = {
	chunkSize: 128,
	treesPerChunk: 25,
	rocksPerChunk: 10,
	crownColors: [
		0xc0392b, 0xe74c3c, 0xe67e22, 0xf39c12, 0x8e44ad, 0x9b59b6, 0xd63384, 0xff6b9d, 0x27ae60,
		0x2ecc71,
	],
	trunkColor: 0x5d4037,
	rockColor: 0x7f8c8d,
};

export interface ChunkDecorations {
	group: THREE.Group;
	dispose(): void;
}

// Singleton geometries + materials — shared across all chunks via InstancedMesh.
// Only one GPU buffer per shape; chunks use setMatrixAt() to place instances.
const crownGeo = new THREE.ConeGeometry(2, 5, 6);
const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 2, 5);
const rockGeo = new THREE.DodecahedronGeometry(1.5, 0);

const crownMat = new THREE.MeshStandardMaterial({ flatShading: true });
const trunkMat = new THREE.MeshStandardMaterial({
	color: DEFAULTS.trunkColor,
});
const rockMat = new THREE.MeshStandardMaterial({
	color: DEFAULTS.rockColor,
	flatShading: true,
});

/** Create instanced decorations (trees + rocks) for a single terrain chunk. */
export function createChunkDecorations(
	chunkX: number,
	chunkZ: number,
	config: HeightmapConfig = DEFAULT_HEIGHTMAP,
	decorationsConfig?: TerrainDecorationsConfig,
): ChunkDecorations {
	const c = { ...DEFAULTS, ...decorationsConfig };
	const group = new THREE.Group();
	const dummy = new THREE.Object3D();
	const color = new THREE.Color();
	const size = c.chunkSize;
	const worldX = chunkX * size;
	const worldZ = chunkZ * size;

	trunkMat.color.setHex(c.trunkColor);
	rockMat.color.setHex(c.rockColor);

	// Unique seed offset per chunk
	const seed = chunkX * 73856093 + chunkZ * 19349663;

	// ── Trees ──
	const crownMesh = new THREE.InstancedMesh(crownGeo, crownMat, c.treesPerChunk);
	const trunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, c.treesPerChunk);
	let treeIdx = 0;

	for (let i = 0; i < c.treesPerChunk * 2 && treeIdx < c.treesPerChunk; i++) {
		const lx = (seededRandom(seed + i, 0) - 0.5) * size;
		const lz = (seededRandom(seed + i, 1) - 0.5) * size;
		const wx = lx + worldX;
		const wz = lz + worldZ;
		const h = getHeight(wx, wz, config);

		// Trees only grow in the mid-altitude band (5–35m): above water, below snow line
		if (h < 5 || h > 35) continue;

		const scale = 0.8 + seededRandom(seed + i, 2) * 0.6;

		dummy.position.set(lx, h + 2.5 * scale, lz);
		dummy.scale.setScalar(scale);
		dummy.updateMatrix();
		crownMesh.setMatrixAt(treeIdx, dummy.matrix);
		crownMesh.setColorAt(treeIdx, color.setHex(c.crownColors[(seed + i) % c.crownColors.length]));

		dummy.position.set(lx, h + 0.5 * scale, lz);
		dummy.updateMatrix();
		trunkMesh.setMatrixAt(treeIdx, dummy.matrix);

		treeIdx++;
	}

	crownMesh.count = treeIdx;
	trunkMesh.count = treeIdx;
	crownMesh.instanceMatrix.needsUpdate = true;
	trunkMesh.instanceMatrix.needsUpdate = true;
	if (crownMesh.instanceColor) crownMesh.instanceColor.needsUpdate = true;

	// ── Rocks ──
	const rockMesh = new THREE.InstancedMesh(rockGeo, rockMat, c.rocksPerChunk);
	let rockIdx = 0;

	for (let i = 0; i < c.rocksPerChunk * 2 && rockIdx < c.rocksPerChunk; i++) {
		const lx = (seededRandom(seed + i + 5000, 0) - 0.5) * size;
		const lz = (seededRandom(seed + i + 5000, 1) - 0.5) * size;
		const wx = lx + worldX;
		const wz = lz + worldZ;
		const h = getHeight(wx, wz, config);

		// Rocks span a wider altitude band than trees (3–50m)
		if (h < 3 || h > 50) continue;

		const scale = 0.5 + seededRandom(seed + i + 5000, 2) * 1.0;
		dummy.position.set(lx, h - 0.3, lz);
		dummy.scale.setScalar(scale);
		dummy.rotation.set(
			seededRandom(seed + i + 5000, 3) * Math.PI,
			seededRandom(seed + i + 5000, 4) * Math.PI,
			0,
		);
		dummy.updateMatrix();
		rockMesh.setMatrixAt(rockIdx, dummy.matrix);
		rockIdx++;
	}

	rockMesh.count = rockIdx;
	rockMesh.instanceMatrix.needsUpdate = true;

	crownMesh.castShadow = true;
	trunkMesh.castShadow = true;
	rockMesh.castShadow = true;

	// Position group at chunk world offset
	group.position.set(worldX, 0, worldZ);
	group.add(crownMesh, trunkMesh, rockMesh);

	return {
		group,
		dispose() {
			crownMesh.dispose();
			trunkMesh.dispose();
			rockMesh.dispose();
		},
	};
}
