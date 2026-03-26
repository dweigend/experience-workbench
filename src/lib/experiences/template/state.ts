import type * as THREE from "three";
import type { ExperienceState } from "../types";

export interface TemplateState extends ExperienceState {
	camera: THREE.PerspectiveCamera;
	moveSpeed: number;
	worldRoot: THREE.Group;
	accentMesh: THREE.Mesh;
	worldRotationSpeed: number;
	worldScale: number;
	skyMesh: THREE.Mesh;
	skyDrift: number;
}
