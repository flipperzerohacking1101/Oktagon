import * as THREE from "three";

export class FightCamera {
  constructor(camera, options = {}) {
    this.camera = camera;

    this.smoothing = options.smoothing ?? 3;
    this.height = options.height ?? 6;
    this.distance = options.distance ?? 11;

    this.targetPosition = new THREE.Vector3();
    this.lookTarget = new THREE.Vector3(0, 1, 0);
  }

  update(player1, player2, deltaTime) {
    if (!player1 || !player2) return;

    const midpoint = new THREE.Vector3()
      .addVectors(
        player1.position,
        player2.position
      )
      .multiplyScalar(0.5);

    const separation = player1.position.distanceTo(
      player2.position
    );

    const dynamicDistance = Math.max(
      this.distance,
      separation * 1.4
    );

    this.targetPosition.set(
      midpoint.x,
      this.height,
      midpoint.z + dynamicDistance
    );

    this.lookTarget.set(
      midpoint.x,
      1,
      midpoint.z
    );

    const smoothingFactor = 1 - Math.exp(
      -this.smoothing * deltaTime
    );

    this.camera.position.lerp(
      this.targetPosition,
      smoothingFactor
    );

    this.camera.lookAt(this.lookTarget);
  }

  setSmoothing(value) {
    this.smoothing = Math.max(0.1, value);
  }

  setHeight(value) {
    this.height = Math.max(2, value);
  }

  setDistance(value) {
    this.distance = Math.max(4, value);
  }

  reset() {
    this.camera.position.set(0, this.height, this.distance);
    this.camera.lookAt(0, 1, 0);
  }
}