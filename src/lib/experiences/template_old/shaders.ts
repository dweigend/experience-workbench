// Responsibility:
// Own material creation only.
// Prefer TSL node materials here and keep scene orchestration out of this file.

import * as THREE from "three";

export interface CheckerGroundMaterialConfig {
  checkerScale?: number;
  darkColor?: THREE.ColorRepresentation;
  lightColor?: THREE.ColorRepresentation;
}

// TSL is the primary material path for the template. The fallback keeps the
// current legacy WebGL preview route operational until the renderer migrates.

const DEFAULTS: Required<CheckerGroundMaterialConfig> = {
  checkerScale: 0.08,
  darkColor: 0x4f9a45,
  lightColor: 0x7fd067,
};

function supportsNodeMaterials(renderer: unknown): boolean {
  return (
    typeof renderer === "object" &&
    renderer !== null &&
    ("isWebGPURenderer" in renderer || "backend" in renderer)
  );
}

async function createTslCheckerGroundMaterial(
  materialConfig?: CheckerGroundMaterialConfig,
): Promise<THREE.Material> {
  const { checker, float, mix, positionWorld, vec3 } = await import(
    "three/tsl"
  );
  const { MeshStandardNodeMaterial } = await import("three/webgpu");

  const resolvedConfig = { ...DEFAULTS, ...materialConfig };
  const darkCheckerColor = new THREE.Color(resolvedConfig.darkColor);
  const lightCheckerColor = new THREE.Color(resolvedConfig.lightColor);
  const checkerPattern = checker(
    positionWorld.xz.mul(float(resolvedConfig.checkerScale)),
  );

  const checkerGroundMaterial = new MeshStandardNodeMaterial();
  checkerGroundMaterial.colorNode = mix(
    vec3(darkCheckerColor.r, darkCheckerColor.g, darkCheckerColor.b),
    vec3(lightCheckerColor.r, lightCheckerColor.g, lightCheckerColor.b),
    checkerPattern,
  );
  checkerGroundMaterial.roughnessNode = float(0.98);
  checkerGroundMaterial.metalnessNode = float(0.0);
  checkerGroundMaterial.flatShading = true;

  return checkerGroundMaterial as unknown as THREE.Material;
}

function createWebglCheckerGroundMaterial(
  materialConfig?: CheckerGroundMaterialConfig,
): THREE.MeshStandardMaterial {
  const resolvedConfig = { ...DEFAULTS, ...materialConfig };
  const darkCheckerColor = new THREE.Color(resolvedConfig.darkColor);
  const lightCheckerColor = new THREE.Color(resolvedConfig.lightColor);
  const checkerGroundMaterial = new THREE.MeshStandardMaterial({
    color: lightCheckerColor,
    flatShading: true,
  });

  checkerGroundMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uCheckerScale = { value: resolvedConfig.checkerScale };
    shader.uniforms.uCheckerDark = { value: darkCheckerColor };
    shader.uniforms.uCheckerLight = { value: lightCheckerColor };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        ["#include <common>", "varying vec3 vWorldPosition;"].join("\n"),
      )
      .replace(
        "#include <begin_vertex>",
        [
          "#include <begin_vertex>",
          "vec4 checkerWorldPosition = modelMatrix * vec4( transformed, 1.0 );",
          "vWorldPosition = checkerWorldPosition.xyz;",
        ].join("\n"),
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        [
          "#include <common>",
          "varying vec3 vWorldPosition;",
          "uniform float uCheckerScale;",
          "uniform vec3 uCheckerDark;",
          "uniform vec3 uCheckerLight;",
        ].join("\n"),
      )
      .replace(
        "#include <color_fragment>",
        [
          "#include <color_fragment>",
          "vec2 checkerGrid = floor(vWorldPosition.xz * uCheckerScale);",
          "float checkerMask = mod(checkerGrid.x + checkerGrid.y, 2.0);",
          "diffuseColor.rgb = mix(uCheckerDark, uCheckerLight, checkerMask);",
        ].join("\n"),
      );
  };

  checkerGroundMaterial.customProgramCacheKey = () =>
    `${resolvedConfig.checkerScale}:${darkCheckerColor.getHexString()}:${lightCheckerColor.getHexString()}`;

  return checkerGroundMaterial;
}

export async function createCheckerGroundMaterial(
  renderer: unknown,
  materialConfig?: CheckerGroundMaterialConfig,
): Promise<THREE.Material> {
  if (supportsNodeMaterials(renderer)) {
    return createTslCheckerGroundMaterial(materialConfig);
  }

  return createWebglCheckerGroundMaterial(materialConfig);
}

export function applyCheckerGroundMaterial(
  terrainGroup: THREE.Group,
  groundMaterial: THREE.Material,
): void {
  for (const child of terrainGroup.children) {
    if (child instanceof THREE.Mesh && child.material !== groundMaterial) {
      child.material = groundMaterial;
    }
  }
}
