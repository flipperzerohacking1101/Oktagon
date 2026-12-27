export class AnimationManager {
  constructor() {
    this.fighters = new Map();
  }

  register(id, fighter) {
    this.fighters.set(id, {
      fighter,
      currentAnimation: "idle",
      animationTime: 0
    });
  }

  play(id, animation, duration = 0.5) {
    const entry = this.fighters.get(id);

    if (!entry) return;

    entry.currentAnimation = animation;
    entry.animationTime = duration;

    if (typeof entry.fighter.playAction === "function") {
      entry.fighter.playAction(animation);
    }
  }

  update(deltaTime) {
    for (const entry of this.fighters.values()) {
      if (entry.animationTime > 0) {
        entry.animationTime -= deltaTime;

        if (entry.animationTime <= 0) {
          entry.animationTime = 0;
          entry.currentAnimation = "idle";
        }
      }
    }
  }

  getAnimation(id) {
    return this.fighters.get(id)?.currentAnimation || null;
  }

  unregister(id) {
    this.fighters.delete(id);
  }

  clear() {
    this.fighters.clear();
  }
}