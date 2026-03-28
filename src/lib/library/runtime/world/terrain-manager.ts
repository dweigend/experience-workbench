// Role: shared-library
// Audience: fix-only, llm
// Builder: hidden
//
// Responsibility:
// Provide one reusable terrain runtime block that builds and updates a single
// rolling terrain surface around a focus position.
//
// This file owns the generic terrain mesh lifecycle, height application, and
// optional color banding. It does not own experience-specific controls,
// material decisions, sky, fog, or lights. Visible layer files compose this
// manager and decide how it should be configured for one experience.

// Imports

import * as THREE from "three";

import { sampleHeightmap, type HeightmapConfig } from "./heightmap";

// Types

interface TerrainRuntimeConfig {
  ringCountPerChunk: number;
  treeDensity: number;
  viewRadius: number;
}

interface TerrainGeometryColors {
  bands: [number, number, number, number];
  grass: number;
  orange: number;
  rock: number;
  snow: number;
  yellow: number;
}

interface TerrainGeometryConfig {
  colors?: TerrainGeometryColors;
  segments: number;
}

interface TerrainDecorationsConfig {
  rocksPerChunk: number;
  treesPerChunk: number;
}

export interface TerrainManagerOptions {
  chunkSize: number;
  decorationsConfig: TerrainDecorationsConfig;
  geometryConfig: TerrainGeometryConfig;
  getHeightmapConfig: () => HeightmapConfig;
  getRuntimeConfig: () => TerrainRuntimeConfig;
  maxPool: number;
}

// Constants

const TERRAIN_MANAGER_TILE_MULTIPLIER = 6;

// Public API

/**
 * Minimal reusable terrain runtime block used by visible terrain layers.
 */
export class TerrainManager {
  group = new THREE.Group();
  ringGroup = new THREE.Group();

  private readonly terrainGeometryConfig: TerrainGeometryConfig;
  private readonly terrainManagerOptions: TerrainManagerOptions;
  private currentHeightmapConfig: HeightmapConfig;
  private readonly terrainMesh: THREE.Mesh<
    THREE.PlaneGeometry,
    THREE.MeshStandardMaterial
  >;

  /**
   * Create one terrain manager with a single rolling terrain mesh.
   */
  constructor(terrainManagerOptions: TerrainManagerOptions) {
    this.terrainManagerOptions = terrainManagerOptions;
    this.terrainGeometryConfig = terrainManagerOptions.geometryConfig;
    this.currentHeightmapConfig = terrainManagerOptions.getHeightmapConfig();
    this.terrainMesh = this.createTerrainMesh();

    this.group.name = "library:terrain";
    this.ringGroup.name = "library:terrain-rings";
    this.group.add(this.terrainMesh);
  }

  /**
   * Reposition and rebuild the active terrain mesh around the focus position.
   */
  update(focusPosition: THREE.Vector3): void {
    this.currentHeightmapConfig =
      this.terrainManagerOptions.getHeightmapConfig();
    this.group.position.x =
      Math.round(focusPosition.x / this.terrainManagerOptions.chunkSize) *
      this.terrainManagerOptions.chunkSize;
    this.group.position.z =
      Math.round(focusPosition.z / this.terrainManagerOptions.chunkSize) *
      this.terrainManagerOptions.chunkSize;

    this.applyHeightsToActiveMesh();
    this.applyTerrainColorsToGeometry(this.terrainMesh.geometry);
  }

  /**
   * Rebuild the terrain geometry in place with the current heightmap config.
   */
  rebuildAllChunks(): void {
    this.currentHeightmapConfig =
      this.terrainManagerOptions.getHeightmapConfig();
    this.applyHeightsToActiveMesh();
    this.applyTerrainColorsToGeometry(this.terrainMesh.geometry);
  }

  /**
   * Dispose the geometry and material resources owned by this manager.
   */
  dispose(): void {
    this.terrainMesh.geometry.dispose();
    this.terrainMesh.material.dispose();
  }

  // Logic

  private applyHeightsToActiveMesh(): void {
    const positionAttribute = this.terrainMesh.geometry.attributes.position;

    for (
      let vertexIndex = 0;
      vertexIndex < positionAttribute.count;
      vertexIndex += 1
    ) {
      const localX = positionAttribute.getX(vertexIndex);
      const localZ = positionAttribute.getY(vertexIndex);
      const worldX = localX + this.group.position.x;
      const worldZ = -localZ + this.group.position.z;
      const sampledHeight = sampleHeightmap(
        worldX,
        worldZ,
        this.currentHeightmapConfig,
      );

      positionAttribute.setZ(vertexIndex, sampledHeight);
    }

    positionAttribute.needsUpdate = true;
    this.terrainMesh.geometry.computeVertexNormals();
  }

  private createTerrainMesh(): THREE.Mesh<
    THREE.PlaneGeometry,
    THREE.MeshStandardMaterial
  > {
    const terrainSize =
      this.terrainManagerOptions.chunkSize * TERRAIN_MANAGER_TILE_MULTIPLIER;
    const terrainSegments = Math.max(8, this.terrainGeometryConfig.segments);
    const terrainGeometry = new THREE.PlaneGeometry(
      terrainSize,
      terrainSize,
      terrainSegments,
      terrainSegments,
    );
    const terrainMaterial = new THREE.MeshStandardMaterial({
      color: this.terrainGeometryConfig.colors?.grass ?? 0x6aa85b,
      flatShading: true,
      vertexColors: Boolean(this.terrainGeometryConfig.colors),
    });
    const terrainMesh = new THREE.Mesh(terrainGeometry, terrainMaterial);

    terrainMesh.rotation.x = -Math.PI / 2;
    terrainMesh.receiveShadow = true;

    this.applyHeightsToGeometry(terrainGeometry);
    this.applyTerrainColorsToGeometry(terrainGeometry);

    return terrainMesh;
  }

  private applyHeightsToGeometry(terrainGeometry: THREE.PlaneGeometry): void {
    const positionAttribute = terrainGeometry.attributes.position;

    for (
      let vertexIndex = 0;
      vertexIndex < positionAttribute.count;
      vertexIndex += 1
    ) {
      const worldX = positionAttribute.getX(vertexIndex);
      const worldZ = -positionAttribute.getY(vertexIndex);
      const sampledHeight = sampleHeightmap(
        worldX,
        worldZ,
        this.currentHeightmapConfig,
      );

      positionAttribute.setZ(vertexIndex, sampledHeight);
    }

    positionAttribute.needsUpdate = true;
    terrainGeometry.computeVertexNormals();
  }

  private applyTerrainColorsToGeometry(
    terrainGeometry: THREE.PlaneGeometry,
  ): void {
    const terrainPalette = this.terrainGeometryConfig.colors;

    if (!terrainPalette) {
      return;
    }

    const terrainColors = new Float32Array(
      terrainGeometry.attributes.position.count * 3,
    );
    const terrainColor = new THREE.Color();
    const positionAttribute = terrainGeometry.attributes.position;

    for (
      let vertexIndex = 0;
      vertexIndex < positionAttribute.count;
      vertexIndex += 1
    ) {
      const terrainHeight = positionAttribute.getZ(vertexIndex);

      if (terrainHeight < terrainPalette.bands[0]) {
        terrainColor.setHex(terrainPalette.grass);
      } else if (terrainHeight < terrainPalette.bands[1]) {
        terrainColor.setHex(terrainPalette.yellow);
      } else if (terrainHeight < terrainPalette.bands[2]) {
        terrainColor.setHex(terrainPalette.orange);
      } else if (terrainHeight < terrainPalette.bands[3]) {
        terrainColor.setHex(terrainPalette.rock);
      } else {
        terrainColor.setHex(terrainPalette.snow);
      }

      terrainColors[vertexIndex * 3] = terrainColor.r;
      terrainColors[vertexIndex * 3 + 1] = terrainColor.g;
      terrainColors[vertexIndex * 3 + 2] = terrainColor.b;
    }

    terrainGeometry.setAttribute(
      "color",
      new THREE.BufferAttribute(terrainColors, 3),
    );
  }
}
