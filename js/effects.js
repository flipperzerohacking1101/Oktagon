import * as THREE from "three";

export class EffectsManager {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    this.effects = [];
    this.shakeTime = 0;
    this.shakeStrength = 0;

    this.originalCameraPosition = camera.position.clone();
  }

  createImpact(position, color = 0xffffff) {
    const geometry = new THREE.RingGeometry(0.15, 0.3, 24);

    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide
    });

    const ring = new THREE.Mesh(geometry, material);

    ring.position.copy(position);
    ring.position.y += 1;
    ring.rotation.x = -Math.PI / 2;

    this.scene.add(ring);

    this.effects.push({
      object: ring,
      material,
      age: 0,
      duration: 0.4
    });

    this.screenShake(0.08, 0.12);
  }

  screenShake(strength = 0.1, duration = 0.15) {
    this.shakeStrength = Math.max(
      this.shakeStrength,
      strength
    );

    this.shakeTime = Math.max(
      this.shakeTime,
      duration
    );
  }

  update(deltaTime) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const effect = this.effects[i];

      effect.age += deltaTime;

      const progress = Math.min(
        effect.age / effect.duration,
        1
      );

      effect.object.scale.setScalar(1 + progress * 2);
      effect.material.opacity = 1 - progress;

      if (progress >= 1) {
        this.scene.remove(effect.object);
        effect.object.geometry.dispose();
        effect.material.dispose();

        this.effects.splice(i, 1);
      }
    }

    if (this.shakeTime > 0) {
      this.shakeTime -= deltaTime;

      const amount =
        this.shakeStrength *
        (this.shakeTime / 0.15);

      this.camera.position.x =
        this.originalCameraPosition.x +
        (Math.random() - 0.5) * amount;

      this.camera.position.y =
        this.originalCameraPosition.y +
        (Math.random() - 0.5) * amount;
    } else {
      this.shakeStrength = 0;
    }
  }

  resetCameraPosition() {
    this.originalCameraPosition.copy(
      this.camera.position
    );
  }

  clear() {
    for (const effect of this.effects) {
      this.scene.remove(effect.object);
      effect.object.geometry.dispose();
      effect.material.dispose();
    }

    this.effects = [];
    this.shakeTime = 0;
    this.shakeStrength = 0;
  }
}