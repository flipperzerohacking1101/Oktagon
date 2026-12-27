import * as THREE from "three";

export class GameRenderer {
  constructor(container, quality = "high") {
    this.container = container;
    this.quality = quality;

    this.renderer = new THREE.WebGLRenderer({
      antialias: quality !== "low",
      alpha: false
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, quality === "high" ? 2 : 1)
    );

    this.renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    this.renderer.shadowMap.enabled = quality === "high";
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;

    container.appendChild(this.renderer.domElement);

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener("resize", this.handleResize);
  }

  render(scene, camera) {
    this.renderer.render(scene, camera);
  }

  handleResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    if (!width || !height) return;

    this.renderer.setSize(width, height);
  }

  setQuality(quality) {
    this.quality = quality;

    this.renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        quality === "high" ? 2 : 1
      )
    );

    this.renderer.shadowMap.enabled = quality === "high";
  }

  destroy() {
    window.removeEventListener("resize", this.handleResize);

    this.renderer.dispose();

    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(
        this.renderer.domElement
      );
    }
  }
}