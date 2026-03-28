// Role: shared-library
// Audience: fix-only, llm
// Builder: hidden
//
// Responsibility:
// Provide one reusable flight-player runtime block for experiences that need a
// hidden locomotion kernel.
//
// This file owns only generic flight motion, camera rig setup, and terrain
// clearance handling. It does not know anything about one specific experience,
// builder layer, or scene composition. Experiences decide whether they expose
// any direct controls for locomotion, but the reusable movement runtime stays
// here under the shared library root.

// Imports

import * as THREE from "three";

// Types

export interface FlightPlayerOptions {
	baseSpeed: number;
	far: number;
	fov: number;
	getTerrainHeight: (worldX: number, worldZ: number) => number;
	near: number;
	spawnPosition: {
		x: number;
		y: number;
		z: number;
	};
	terrainSlowdown?: number;
}

export interface OrientationInput {
	pitch: number;
	roll: number;
	timestamp: number;
	type: "orientation";
}

export interface SpeedInput {
	action: "accelerate" | "brake";
	active: boolean;
	timestamp: number;
	type: "speed";
}

// Constants

const DEGREE_TO_RADIANS = Math.PI / 180;

// Public API

/**
 * Reusable hidden flight player with a rig and camera.
 */
export class FlightPlayer {
	baseSpeed: number;
	camera: THREE.PerspectiveCamera;
	getTerrainHeight: FlightPlayerOptions["getTerrainHeight"];
	lerpAlpha = 0.14;
	minClearance = 10;
	rig = new THREE.Group();
	rollYawMultiplier = 1.5;
	terrainSlowdown: number;

	private accelerating = false;
	private braking = false;
	private currentPitch = 0;
	private currentRoll = 0;
	private heading = 0;
	private targetPitch = 0;
	private targetRoll = 0;
	private velocity: number;

	/**
	 * Create one flight player with a rig-mounted perspective camera.
	 */
	constructor(flightPlayerOptions: FlightPlayerOptions) {
		this.baseSpeed = flightPlayerOptions.baseSpeed;
		this.getTerrainHeight = flightPlayerOptions.getTerrainHeight;
		this.terrainSlowdown = flightPlayerOptions.terrainSlowdown ?? 1;
		this.velocity = flightPlayerOptions.baseSpeed;

		this.camera = new THREE.PerspectiveCamera(
			flightPlayerOptions.fov,
			1,
			flightPlayerOptions.near,
			flightPlayerOptions.far,
		);
		this.camera.position.set(0, 3, 12);
		this.camera.lookAt(0, 1, -24);

		this.rig.position.set(
			flightPlayerOptions.spawnPosition.x,
			flightPlayerOptions.spawnPosition.y,
			flightPlayerOptions.spawnPosition.z,
		);
		this.rig.add(this.camera);
	}

	/**
	 * Store the latest orientation target for the next tick.
	 */
	updateOrientation(orientationInput: OrientationInput) {
		this.targetPitch = THREE.MathUtils.clamp(orientationInput.pitch, -60, 60);
		this.targetRoll = THREE.MathUtils.clamp(orientationInput.roll, -60, 60);
	}

	/**
	 * Store the latest speed-control state for the next tick.
	 */
	updateSpeed(speedInput: SpeedInput) {
		if (speedInput.action === "accelerate") {
			this.accelerating = speedInput.active;
			return;
		}

		this.braking = speedInput.active;
	}

	/**
	 * Advance the flight player one frame.
	 */
	tick(deltaSeconds: number) {
		this.currentPitch +=
			(this.targetPitch - this.currentPitch) * this.lerpAlpha;
		this.currentRoll +=
			(this.targetRoll - this.currentRoll) * this.lerpAlpha;

		this.updateVelocity();

		const pitchRadians = this.currentPitch * DEGREE_TO_RADIANS;
		const rollRadians = this.currentRoll * DEGREE_TO_RADIANS;

		this.heading -= rollRadians * this.rollYawMultiplier * deltaSeconds;

		const forwardVector = new THREE.Vector3(
			-Math.sin(this.heading) * Math.cos(pitchRadians),
			-Math.sin(pitchRadians),
			-Math.cos(this.heading) * Math.cos(pitchRadians),
		);

		this.rig.position.addScaledVector(forwardVector, this.velocity * deltaSeconds);
		this.rig.rotation.set(-pitchRadians, this.heading, -rollRadians, "YXZ");

		this.clampToTerrain();
	}

	// Logic

	private clampToTerrain() {
		const terrainHeight = this.getTerrainHeight(
			this.rig.position.x,
			this.rig.position.z,
		);
		const minimumHeight = terrainHeight + this.minClearance;

		if (this.rig.position.y < minimumHeight) {
			this.rig.position.y = minimumHeight;
			this.velocity *= this.terrainSlowdown;
		}
	}

	private updateVelocity() {
		if (this.accelerating) {
			this.velocity = this.baseSpeed * 2;
			return;
		}

		if (this.braking) {
			this.velocity = this.baseSpeed * 0.25;
			return;
		}

		this.velocity = this.baseSpeed;
	}
}
