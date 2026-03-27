import * as THREE from "three";
import { getHeight, type HeightmapConfig } from "./heightmap";

interface TerrainRuntimeConfig {
  ringCountPerChunk: number;
  treeDensity: number;
  viewRadius: number;
}

interface TerrainGeometryConfig {
  colors?: {
    bands: [number, number, number, number];
    grass: number;
    orange: number;
    rock: number;
    snow: number;
    yellow: number;
  };
  segments: number;
}

interface TerrainManagerOptions {
  chunkSize: number;
  decorationsConfig: {
    rocksPerChunk: number;
    treesPerChunk: number;
  };
  geometryConfig: TerrainGeometryConfig;
  getHeightmapConfig: () => HeightmapConfig;
  getRuntimeConfig: () => TerrainRuntimeConfig;
  maxPool: number;
}

const TERRAIN_TILE_MULTIPLIER = 6;

export class TerrainManager {
  group = new THREE.Group();
  ringGroup = new THREE.Group();

  private geometryConfig: TerrainGeometryConfig;
  private heightmapConfig: HeightmapConfig;
  private mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private options: TerrainManagerOptions;

  constructor(options: TerrainManagerOptions) {
    this.options = options;
    this.geometryConfig = options.geometryConfig;
    this.heightmapConfig = options.getHeightmapConfig();
    this.mesh = this.createGroundMesh();

    this.group.add(this.mesh);
  }

  update(playerPosition: THREE.Vector3) {
    this.heightmapConfig = this.options.getHeightmapConfig();
    this.group.position.x =
      Math.round(playerPosition.x / this.options.chunkSize) *
      this.options.chunkSize;
    this.group.position.z =
      Math.round(playerPosition.z / this.options.chunkSize) *
      this.options.chunkSize;

    this.applyHeights();
    this.applyTerrainColors(this.mesh.geometry);
  }

  rebuildAllChunks() {
    this.heightmapConfig = this.options.getHeightmapConfig();
    this.applyHeights();
    this.applyTerrainColors(this.mesh.geometry);
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }

  private applyHeights() {
    const position = this.mesh.geometry.attributes.position;

    for (let index = 0; index < position.count; index += 1) {
      const localX = position.getX(index);
      const localZ = position.getY(index);
      const worldX = localX + this.group.position.x;
      const worldZ = -localZ + this.group.position.z;
      const height = getHeight(worldX, worldZ, this.heightmapConfig);

      position.setZ(index, height);
    }

    position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }

  private createGroundMesh() {
    const size = this.options.chunkSize * TERRAIN_TILE_MULTIPLIER;
    const segments = Math.max(8, this.geometryConfig.segments);
    const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
    const material = new THREE.MeshStandardMaterial({
      color: this.geometryConfig.colors?.grass ?? 0x6aa85b,
      flatShading: true,
      vertexColors: Boolean(this.geometryConfig.colors),
    });
    const mesh = new THREE.Mesh(geometry, material);

    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;

    this.applyHeightsToGeometry(geometry);
    this.applyTerrainColors(geometry);

    return mesh;
  }

  private applyHeightsToGeometry(geometry: THREE.PlaneGeometry) {
    const position = geometry.attributes.position;

    for (let index = 0; index < position.count; index += 1) {
      const worldX = position.getX(index);
      const worldZ = -position.getY(index);
      const height = getHeight(worldX, worldZ, this.heightmapConfig);

      position.setZ(index, height);
    }

    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  private applyTerrainColors(geometry: THREE.PlaneGeometry) {
    const palette = this.geometryConfig.colors;

    if (!palette) {
      return;
    }

    const colors = new Float32Array(geometry.attributes.position.count * 3);
    const color = new THREE.Color();
    const position = geometry.attributes.position;

    for (let index = 0; index < position.count; index += 1) {
      const height = position.getZ(index);

      if (height < palette.bands[0]) {
        color.setHex(palette.grass);
      } else if (height < palette.bands[1]) {
        color.setHex(palette.yellow);
      } else if (height < palette.bands[2]) {
        color.setHex(palette.orange);
      } else if (height < palette.bands[3]) {
        color.setHex(palette.rock);
      } else {
        color.setHex(palette.snow);
      }

      colors[index * 3] = color.r;
      colors[index * 3 + 1] = color.g;
      colors[index * 3 + 2] = color.b;
    }

    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }
}
