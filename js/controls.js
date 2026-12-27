export class ControlsManager {
  constructor() {
    this.keys = new Set();
    this.touchInputs = new Set();
    this.enabled = true;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", () => this.clear());
  }

  handleKeyDown(event) {
    const key = event.code;

    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]
        .includes(key)
    ) {
      event.preventDefault();
    }

    if (this.enabled) {
      this.keys.add(key);
    }
  }

  handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  setTouchInput(action, pressed) {
    if (pressed) {
      this.touchInputs.add(action);
    } else {
      this.touchInputs.delete(action);
    }
  }

  isPressed(action) {
    if (!this.enabled) return false;

    return this.keys.has(action) ||
      this.touchInputs.has(action);
  }

  getPlayer1Input() {
    return {
      up: this.isPressed("KeyW"),
      down: this.isPressed("KeyS"),
      left: this.isPressed("KeyA"),
      right: this.isPressed("KeyD"),
      attack: this.isPressed("Space"),
      block: this.isPressed("KeyF"),
      jab: this.isPressed("KeyJ"),
      kick: this.isPressed("KeyK")
    };
  }

  getPlayer2Input() {
    return {
      up: this.isPressed("ArrowUp"),
      down: this.isPressed("ArrowDown"),
      left: this.isPressed("ArrowLeft"),
      right: this.isPressed("ArrowRight"),
      attack: this.isPressed("Enter"),
      block: this.isPressed("ShiftRight"),
      jab: this.isPressed("Numpad1"),
      kick: this.isPressed("Numpad2")
    };
  }

  disable() {
    this.enabled = false;
    this.clear();
  }

  enable() {
    this.enabled = true;
  }

  clear() {
    this.keys.clear();
    this.touchInputs.clear();
  }

  destroy() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.clear();
  }
}