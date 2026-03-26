import * as THREE from "three";
import type { SetupContext } from "../types";
import type { TemplateState } from "./state";

export function createWorld(ctx: SetupContext) {
	const worldRoot = new THREE.Group();
	const accentMaterial = new THREE.MeshStandardMaterial({
		color: "#9bd4ff",
		roughness: 0.25,
		metalness: 0.2,
	});
	const accentMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1.8, 0.45, 128, 24), accentMaterial);
	accentMesh.position.y = 3;
	worldRoot.add(accentMesh);

	const floor = new THREE.Mesh(
		new THREE.CircleGeometry(28, 96),
		new THREE.MeshStandardMaterial({ color: "#111826", roughness: 0.9 }),
	);
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	worldRoot.add(floor);

	ctx.scene.add(worldRoot);

	return {
		worldRoot,
		accentMesh,
		worldRotationSpeed: 0.35,
		worldScale: 1,
	};
}

export function updateWorld(state: TemplateState, delta: number): void {
	state.accentMesh.rotation.x += delta * state.worldRotationSpeed * 0.6;
	state.accentMesh.rotation.y += delta * state.worldRotationSpeed;
}

export function disposeWorld(state: TemplateState, scene: THREE.Scene): void {
	state.worldRoot.traverse((child) => {
		if (child instanceof THREE.Mesh) {
			child.geometry.dispose();
			if (Array.isArray(child.material)) {
				for (const material of child.material) material.dispose();
			} else {
				child.material.dispose();
			}
		}
	});

	scene.remove(state.worldRoot);
}
