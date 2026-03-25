import * as THREE from "three";
import type { ExperienceState, SetupContext, TickContext } from "../types";

export interface CristalCaveState extends ExperienceState {
	crystals: THREE.Group;
	crystalMaterial: THREE.MeshPhysicalMaterial;
	ground: THREE.Mesh;
	groundMaterial: THREE.MeshStandardMaterial;
	camera: THREE.PerspectiveCamera;
	moveSpeed: number;
	rotationSpeed: number;
	fractalScale: number;
	crystalCount: number;
	orbitalLights: OrbitalLightConfig[];
}

interface OrbitalLightConfig {
	light: THREE.PointLight;
	orbitRadius: number;
	orbitSpeed: number;
	phaseOffset: number;
}

const CRYSTAL_COLORS = [
	0x88ddff, // cyan
	0xff88dd, // magenta
	0x88ffaa, // mint
	0xaaaaff, // lavender
	0xffdd88, // gold
];

function createCrystalGeometry(): THREE.BufferGeometry {
	const geo = new THREE.IcosahedronGeometry(1, 0);
	const posAttr = geo.getAttribute("position");
	const vertex = new THREE.Vector3();

	for (let i = 0; i < posAttr.count; i++) {
		vertex.fromBufferAttribute(posAttr, i);
		vertex.normalize().multiplyScalar(1 + Math.random() * 0.3);
		posAttr.setXYZ(i, vertex.x, vertex.y, vertex.z);
	}

	geo.computeVertexNormals();
	return geo;
}

function createCrystalMaterial(
	color: string,
	transmission: number,
): THREE.MeshPhysicalMaterial {
	return new THREE.MeshPhysicalMaterial({
		color: new THREE.Color(color),
		metalness: 0.0,
		roughness: 0.05,
		transmission: transmission,
		thickness: 2.5,
		ior: 1.5,
		clearcoat: 1.0,
		clearcoatRoughness: 0.1,
		envMapIntensity: 1.5,
		transparent: true,
		opacity: 0.95,
	});
}

function createCrystalFormation(
	count: number,
	material: THREE.MeshPhysicalMaterial,
	fractalScale: number,
): THREE.Group {
	const group = new THREE.Group();
	const crystalGeo = createCrystalGeometry();

	for (let i = 0; i < count; i++) {
		const mesh = new THREE.Mesh(crystalGeo, material);

		const angle = (i / count) * Math.PI * 2;
		const radius = 5 + Math.random() * 35 * fractalScale;
		const height = Math.sin(i * 0.3) * 8 + Math.random() * 15;

		mesh.position.set(
			Math.cos(angle) * radius + (Math.random() - 0.5) * 10,
			height,
			Math.sin(angle) * radius + (Math.random() - 0.5) * 10,
		);

		const scale = 0.5 + Math.random() * 2.5;
		mesh.scale.set(scale, scale * (1 + Math.random() * 0.5), scale);

		mesh.rotation.set(
			Math.random() * Math.PI,
			Math.random() * Math.PI,
			Math.random() * Math.PI,
		);

		mesh.castShadow = true;
		mesh.receiveShadow = true;

		group.add(mesh);
	}

	const stalactites = Math.floor(count * 0.3);
	for (let i = 0; i < stalactites; i++) {
		const coneGeo = new THREE.ConeGeometry(0.3 + Math.random() * 0.5, 2 + Math.random() * 4, 6);
		const cone = new THREE.Mesh(coneGeo, material);

		cone.position.set(
			(Math.random() - 0.5) * 60,
			25 + Math.random() * 15,
			(Math.random() - 0.5) * 60,
		);
		cone.rotation.x = Math.PI;

		group.add(cone);
	}

	return group;
}

function createOrbitalLights(scene: THREE.Scene): OrbitalLightConfig[] {
	const lights: OrbitalLightConfig[] = [];

	CRYSTAL_COLORS.forEach((color, i) => {
		const light = new THREE.PointLight(color, 2.5, 60, 1.5);
		light.castShadow = true;
		scene.add(light);

		lights.push({
			light,
			orbitRadius: 12 + i * 6,
			orbitSpeed: 0.2 + i * 0.08,
			phaseOffset: (i * Math.PI * 2) / CRYSTAL_COLORS.length,
		});
	});

	return lights;
}

export async function setup(ctx: SetupContext): Promise<CristalCaveState> {
	const groundMaterial = new THREE.MeshStandardMaterial({
		color: 0x1a1a2e,
		metalness: 0.8,
		roughness: 0.15,
	});

	const groundGeometry = new THREE.PlaneGeometry(300, 300);
	const ground = new THREE.Mesh(groundGeometry, groundMaterial);
	ground.rotation.x = -Math.PI / 2;
	ground.position.y = -2;
	ground.receiveShadow = true;
	ctx.scene.add(ground);

	const crystalMaterial = createCrystalMaterial("#88ddff", 0.85);

	const crystals = createCrystalFormation(80, crystalMaterial, 1.5);
	ctx.scene.add(crystals);

	const orbitalLights = createOrbitalLights(ctx.scene);

	const envMap = new THREE.CubeTextureLoader().load([
		"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
		"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
		"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
		"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
		"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
		"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
	]);
	envMap.mapping = THREE.CubeReflectionMapping;
	ctx.scene.environment = envMap;

	return {
		crystals,
		crystalMaterial,
		ground,
		groundMaterial,
		camera: ctx.camera,
		moveSpeed: 5,
		rotationSpeed: 0.1,
		fractalScale: 1.5,
		crystalCount: 80,
		orbitalLights,
	};
}

export function tick(
	state: ExperienceState,
	ctx: TickContext,
): { state: ExperienceState; outputs?: Record<string, number> } {
	const s = state as CristalCaveState;

	for (const child of s.crystals.children) {
		child.rotation.y += s.rotationSpeed * ctx.delta;
		child.rotation.x += s.rotationSpeed * 0.5 * ctx.delta;
	}

	const pos = ctx.playerPosition;

	for (const orb of s.orbitalLights) {
		const angle = ctx.elapsed * orb.orbitSpeed + orb.phaseOffset;
		orb.light.position.set(
			pos.x + Math.cos(angle) * orb.orbitRadius,
			pos.y + 5 + Math.sin(angle * 0.7) * 4,
			pos.z + Math.sin(angle) * orb.orbitRadius,
		);
	}

	return { state: s };
}

export function dispose(state: ExperienceState, scene: THREE.Scene): void {
	const s = state as CristalCaveState;

	for (const child of s.crystals.children) {
		if (child instanceof THREE.Mesh) {
			child.geometry.dispose();
		}
	}
	s.crystalMaterial.dispose();
	scene.remove(s.crystals);

	if (s.ground.geometry) s.ground.geometry.dispose();
	s.groundMaterial.dispose();
	scene.remove(s.ground);

	for (const orb of s.orbitalLights) {
		scene.remove(orb.light);
		orb.light.dispose();
	}

	if (scene.environment) {
		scene.environment.dispose();
	}
}
