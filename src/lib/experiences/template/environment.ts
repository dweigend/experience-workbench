import * as THREE from "three";
import type { SetupContext } from "../types";
import type { TemplateState } from "./state";

export function createEnvironment(ctx: SetupContext) {
	const skyMesh = new THREE.Mesh(
		new THREE.SphereGeometry(140, 32, 24),
		new THREE.MeshBasicMaterial({
			color: "#2b4260",
			side: THREE.BackSide,
		}),
	);

	ctx.scene.add(skyMesh);

	return {
		skyMesh,
		skyDrift: 0.04,
	};
}

export function updateEnvironment(state: TemplateState, elapsed: number): void {
	state.skyMesh.rotation.y = elapsed * state.skyDrift;
}

export function disposeEnvironment(state: TemplateState, scene: THREE.Scene): void {
	scene.remove(state.skyMesh);
	state.skyMesh.geometry.dispose();

	if (state.skyMesh.material instanceof THREE.Material) {
		state.skyMesh.material.dispose();
	}
}
