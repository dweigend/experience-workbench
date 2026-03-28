// Role: shared-library
// Audience: fix-only, llm
// Builder: hidden
//
// Responsibility:
// Provide one reusable checker-ground material block that can be configured by
// visible experience layers.
//
// This file owns the generic material implementation and the update hook for
// the WebGL fallback path. Experience files decide when to create it, how to
// configure it, and which terrain or object groups receive it. The reusable
// implementation stays in the shared library instead of being embedded in one
// template layer.

// Imports

import * as THREE from "three";

// Types

export interface CheckerGroundMaterialConfig {
  checkerScale?: number;
  darkColor?: THREE.ColorRepresentation;
  lightColor?: THREE.ColorRepresentation;
}

interface CheckerGroundUniformCache {
  uCheckerDark: { value: THREE.Color };
  uCheckerLight: { value: THREE.Color };
  uCheckerScale: { value: number };
}

const CHECKER_GROUND_DEFAULTS: Required<CheckerGroundMaterialConfig> = {
  checkerScale: 0.08,
  darkColor: 0x4f9a45,
  lightColor: 0x7fd067,
};

// Logic

function resolveCheckerGroundConfig(
  checkerGroundMaterialConfig?: CheckerGroundMaterialConfig,
): Required<CheckerGroundMaterialConfig> {
  return {
    ...CHECKER_GROUND_DEFAULTS,
    ...checkerGroundMaterialConfig,
  };
}

function supportsNodeMaterials(renderer: unknown): boolean {
  return (
    typeof renderer === "object" &&
    renderer !== null &&
    ("isWebGPURenderer" in renderer || "backend" in renderer)
  );
}

async function createTslCheckerGroundMaterial(
  checkerGroundMaterialConfig?: CheckerGroundMaterialConfig,
): Promise<THREE.Material> {
  const { checker, float, mix, positionWorld, vec3 } = await import(
    "three/tsl"
  );
  const { MeshStandardNodeMaterial } = await import("three/webgpu");

  const resolvedCheckerGroundConfig = resolveCheckerGroundConfig(
    checkerGroundMaterialConfig,
  );
  const checkerDarkColor = new THREE.Color(
    resolvedCheckerGroundConfig.darkColor,
  );
  const checkerLightColor = new THREE.Color(
    resolvedCheckerGroundConfig.lightColor,
  );
  const checkerPattern = checker(
    positionWorld.xz.mul(float(resolvedCheckerGroundConfig.checkerScale)),
  );

  const checkerGroundMaterial = new MeshStandardNodeMaterial();
  checkerGroundMaterial.colorNode = mix(
    vec3(checkerDarkColor.r, checkerDarkColor.g, checkerDarkColor.b),
    vec3(checkerLightColor.r, checkerLightColor.g, checkerLightColor.b),
    checkerPattern,
  );
  checkerGroundMaterial.roughnessNode = float(0.98);
  checkerGroundMaterial.metalnessNode = float(0.0);
  checkerGroundMaterial.flatShading = true;
  checkerGroundMaterial.userData.checkerGroundConfig =
    resolvedCheckerGroundConfig;

  return checkerGroundMaterial as unknown as THREE.Material;
}

function createWebglCheckerGroundMaterial(
  checkerGroundMaterialConfig?: CheckerGroundMaterialConfig,
): THREE.MeshStandardMaterial {
  const resolvedCheckerGroundConfig = resolveCheckerGroundConfig(
    checkerGroundMaterialConfig,
  );
  const checkerDarkColor = new THREE.Color(
    resolvedCheckerGroundConfig.darkColor,
  );
  const checkerLightColor = new THREE.Color(
    resolvedCheckerGroundConfig.lightColor,
  );
  const checkerGroundMaterial = new THREE.MeshStandardMaterial({
    color: checkerLightColor,
    flatShading: true,
  });

  checkerGroundMaterial.userData.checkerGroundConfig =
    resolvedCheckerGroundConfig;

  checkerGroundMaterial.onBeforeCompile = (shader) => {
    const checkerGroundUniforms: CheckerGroundUniformCache = {
      uCheckerDark: { value: checkerDarkColor.clone() },
      uCheckerLight: { value: checkerLightColor.clone() },
      uCheckerScale: { value: resolvedCheckerGroundConfig.checkerScale },
    };

    checkerGroundMaterial.userData.checkerGroundUniforms =
      checkerGroundUniforms;

    shader.uniforms.uCheckerScale = checkerGroundUniforms.uCheckerScale;
    shader.uniforms.uCheckerDark = checkerGroundUniforms.uCheckerDark;
    shader.uniforms.uCheckerLight = checkerGroundUniforms.uCheckerLight;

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

  checkerGroundMaterial.customProgramCacheKey = () => "checker-ground";

  return checkerGroundMaterial;
}

// Public API

/**
 * Create the reusable checker-ground material for the current renderer path.
 */
export async function createCheckerGroundMaterial(
  renderer: unknown,
  checkerGroundMaterialConfig?: CheckerGroundMaterialConfig,
): Promise<THREE.Material> {
  if (supportsNodeMaterials(renderer)) {
    return createTslCheckerGroundMaterial(checkerGroundMaterialConfig);
  }

  return createWebglCheckerGroundMaterial(checkerGroundMaterialConfig);
}

/**
 * Update an existing checker-ground material with new control values.
 */
export function updateCheckerGroundMaterial(
  checkerGroundMaterial: THREE.Material,
  checkerGroundMaterialConfig?: CheckerGroundMaterialConfig,
): void {
  const resolvedCheckerGroundConfig = resolveCheckerGroundConfig(
    checkerGroundMaterialConfig,
  );

  checkerGroundMaterial.userData.checkerGroundConfig =
    resolvedCheckerGroundConfig;

  if (!(checkerGroundMaterial instanceof THREE.MeshStandardMaterial)) {
    return;
  }

  checkerGroundMaterial.color.set(resolvedCheckerGroundConfig.lightColor);

  const checkerGroundUniforms = checkerGroundMaterial.userData
    .checkerGroundUniforms as CheckerGroundUniformCache | undefined;

  if (!checkerGroundUniforms) {
    return;
  }

  checkerGroundUniforms.uCheckerScale.value =
    resolvedCheckerGroundConfig.checkerScale;
  checkerGroundUniforms.uCheckerDark.value.set(
    resolvedCheckerGroundConfig.darkColor,
  );
  checkerGroundUniforms.uCheckerLight.value.set(
    resolvedCheckerGroundConfig.lightColor,
  );
}

/**
 * Apply one checker-ground material to every mesh directly below a target
 * group.
 */
export function applyCheckerGroundMaterial(
  terrainGroup: THREE.Group,
  checkerGroundMaterial: THREE.Material,
): void {
  for (const terrainChild of terrainGroup.children) {
    if (
      terrainChild instanceof THREE.Mesh &&
      terrainChild.material !== checkerGroundMaterial
    ) {
      terrainChild.material = checkerGroundMaterial;
    }
  }
}
