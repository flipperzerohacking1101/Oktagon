import * as THREE from "three";

export class Arena {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();

    this.createFloor();
    this.createOctagon();
    this.createPosts();
    this.createLighting();

    this.scene.add(this.group);
  }

  createFloor() {
    const floorGeometry = new THREE.CircleGeometry(7, 8);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x30343b,
      roughness: 0.85
    });

    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    this.group.add(floor);

    const centreGeometry = new THREE.CircleGeometry(2.5, 8);
    const centreMaterial = new THREE.MeshStandardMaterial({
      color: 0x454b55,
      roughness: 0.9
    });

    const centre = new THREE.Mesh(centreGeometry, centreMaterial);
    centre.rotation.x = -Math.PI / 2;
    centre.position.y = 0.015;
    this.group.add(centre);
  }

  createOctagon() {
    const radius = 7;
    const points = [];

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      points.push(
        new THREE.Vector3(
          Math.cos(angle) * radius,
          0,
          Math.sin(angle) * radius
        )
      );
    }

    const material = new THREE.LineBasicMaterial({
      color: 0xd6a84b
    });

    const geometry = new THREE.BufferGeometry().setFromPoints([
      ...points,
      points[0]
    ]);

    const outline = new THREE.Line(geometry, material);
    outline.position.y = 0.04;
    this.group.add(outline);
  }

  createPosts() {
    const radius = 7;
    const postGeometry = new THREE.CylinderGeometry(
      0.12,
      0.12,
      3.5,
      12
    );

    const postMaterial = new THREE.MeshStandardMaterial({
      color: 0x171a20,
      metalness: 0.6,
      roughness: 0.4
    });

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;

      const post = new THREE.Mesh(
        postGeometry,
        postMaterial
      );

      post.position.set(
        Math.cos(angle) * radius,
        1.75,
        Math.sin(angle) * radius
      );

      this.group.add(post);
    }
  }

  createLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 1.1);
    this.group.add(ambient);

    const spotlight = new THREE.DirectionalLight(
      0xffffff,
      2
    );

    spotlight.position.set(4, 10, 5);
    this.group.add(spotlight);
  }

  destroy() {
    this.scene.remove(this.group);

    this.group.traverse((object) => {
      if (object.geometry) object.geometry.dispose();

      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  }
}