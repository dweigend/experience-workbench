import * as THREE from "three";
import type { ExperienceState } from "../types";
import type { CristalCaveState } from "./scene";

export function applySettings(
	id: string,
	value: number | boolean | string,
	state: ExperienceState,
	scene: THREE.Scene,
): void {
	const s = state as CristalCaveState;

	switch (id) {
		case "moveSpeed":
			s.moveSpeed = value as number;
			break;

		case "crystalCount": {
			const count = value as number;
			if (count === s.crystalCount) return;

			for (const child of s.crystals.children) {
				if (child instanceof THREE.Mesh) {
					child.geometry.dispose();
				}
			}
			scene.remove(s.crystals);

			const newCrystals = createCrystalFormationFromState(count, s);
			s.crystals = newCrystals;
			s.crystalCount = count;
			scene.add(s.crystals);
			break;
		}

		case "crystalColor":
			s.crystalMaterial.color.set(value as string);
			break;

		case "transmission":
			s.crystalMaterial.transmission = value as number;
			s.crystalMaterial.needsUpdate = true;
			break;

		case "fractalScale":
			s.fractalScale = value as number;
			break;

		case "lightIntensity": {
			for (const orb of s.orbitalLights) {
				orb.light.intensity = (value as number) * 1.5;
			}
			break;
		}

		case "rotationSpeed":
			s.rotationSpeed = value as number;
			break;

		default:
			break;
	}
}

function createCrystalFormationFromState(
	count: number,
	s: CristalCaveState,
): THREE.Group {
	const group = new THREE.Group();
	const crystalGeo = new THREE.IcosahedronGeometry(1, 0);

	const posAttr = crystalGeo.getAttribute("position");
	const vertex = new THREE.Vector3();

	for (let i = 0; i < posAttr.count; i++) {
		vertex.fromBufferAttribute(posAttr, i);
		vertex.normalize().multiplyScalar(1 + Math.random() * 0.3);
		posAttr.setXYZ(i, vertex.x, vertex.y, vertex.z);
	}

	crystalGeo.computeVertexNormals();

	for (let i = 0; i < count; i++) {
		const mesh = new THREE.Mesh(crystalGeo, s.crystalMaterial);

		const angle = (i / count) * Math.PI * 2;
		const radius = 5 + Math.random() * 35 * s.fractalScale;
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

	return group;
}
