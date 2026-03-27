import * as THREE from "three";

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

const DEGREE_TO_RADIANS = Math.PI / 180;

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

  constructor(options: FlightPlayerOptions) {
    this.baseSpeed = options.baseSpeed;
    this.getTerrainHeight = options.getTerrainHeight;
    this.terrainSlowdown = options.terrainSlowdown ?? 1;
    this.velocity = options.baseSpeed;

    this.camera = new THREE.PerspectiveCamera(
      options.fov,
      1,
      options.near,
      options.far,
    );
    this.camera.position.set(0, 3, 12);
    this.camera.lookAt(0, 1, -24);

    this.rig.position.set(
      options.spawnPosition.x,
      options.spawnPosition.y,
      options.spawnPosition.z,
    );
    this.rig.add(this.camera);
  }

  updateOrientation(input: OrientationInput) {
    this.targetPitch = THREE.MathUtils.clamp(input.pitch, -60, 60);
    this.targetRoll = THREE.MathUtils.clamp(input.roll, -60, 60);
  }

  updateSpeed(input: SpeedInput) {
    if (input.action === "accelerate") {
      this.accelerating = input.active;
      return;
    }

    this.braking = input.active;
  }

  tick(deltaSeconds: number) {
    this.currentPitch +=
      (this.targetPitch - this.currentPitch) * this.lerpAlpha;
    this.currentRoll += (this.targetRoll - this.currentRoll) * this.lerpAlpha;

    this.updateVelocity();

    const pitchRadians = this.currentPitch * DEGREE_TO_RADIANS;
    const rollRadians = this.currentRoll * DEGREE_TO_RADIANS;

    this.heading -= rollRadians * this.rollYawMultiplier * deltaSeconds;

    const forward = new THREE.Vector3(
      -Math.sin(this.heading) * Math.cos(pitchRadians),
      -Math.sin(pitchRadians),
      -Math.cos(this.heading) * Math.cos(pitchRadians),
    );

    this.rig.position.addScaledVector(forward, this.velocity * deltaSeconds);
    this.rig.rotation.set(-pitchRadians, this.heading, -rollRadians, "YXZ");

    this.clampToTerrain();
  }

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
