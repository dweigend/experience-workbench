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

function isNodeRenderer(renderer: unknown): boolean {
  return (
    typeof renderer === "object" &&
    renderer !== null &&
    ("isWebGPURenderer" in renderer || "backend" in renderer)
  );
}

async function createCheckerGroundMaterialTSL(
  config?: CheckerGroundMaterialConfig,
): Promise<THREE.Material> {
  const { checker, float, mix, positionWorld, vec3 } = await import(
    "three/tsl"
  );
  const { MeshStandardNodeMaterial } = await import("three/webgpu");

  const c = { ...DEFAULTS, ...config };
  const dark = new THREE.Color(c.darkColor);
  const light = new THREE.Color(c.lightColor);
  const pattern = checker(positionWorld.xz.mul(float(c.checkerScale)));

  const material = new MeshStandardNodeMaterial();
  material.colorNode = mix(
    vec3(dark.r, dark.g, dark.b),
    vec3(light.r, light.g, light.b),
    pattern,
  );
  material.roughnessNode = float(0.98);
  material.metalnessNode = float(0.0);
  material.flatShading = true;

  return material as unknown as THREE.Material;
}

function createCheckerGroundMaterialFallback(
  config?: CheckerGroundMaterialConfig,
): THREE.MeshStandardMaterial {
  const c = { ...DEFAULTS, ...config };
  const dark = new THREE.Color(c.darkColor);
  const light = new THREE.Color(c.lightColor);
  const material = new THREE.MeshStandardMaterial({
    color: light,
    flatShading: true,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCheckerScale = { value: c.checkerScale };
    shader.uniforms.uCheckerDark = { value: dark };
    shader.uniforms.uCheckerLight = { value: light };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        ["#include <common>", "varying vec3 vWorldPosition;"].join("\n"),
      )
      .replace(
        "#include <worldpos_vertex>",
        [
          "#include <worldpos_vertex>",
          "vWorldPosition = worldPosition.xyz;",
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

  material.customProgramCacheKey = () =>
    `${c.checkerScale}:${dark.getHexString()}:${light.getHexString()}`;

  return material;
}

export async function createCheckerGroundMaterial(
  renderer: unknown,
  config?: CheckerGroundMaterialConfig,
): Promise<THREE.Material> {
  if (isNodeRenderer(renderer)) {
    return createCheckerGroundMaterialTSL(config);
  }

  return createCheckerGroundMaterialFallback(config);
}

export function applyCheckerGroundMaterial(
  group: THREE.Group,
  material: THREE.Material,
): void {
  for (const child of group.children) {
    if (child instanceof THREE.Mesh && child.material !== material) {
      child.material = material;
    }
  }
}
