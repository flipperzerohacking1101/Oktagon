const SAVE_KEY = "mma-game-save";

export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  createDefaultSave() {
    return {
      version: 1,
      selectedFighter: null,
      unlockedFighters: [],
      careerProgress: {},
      tournamentProgress: null,
      settings: {},
      lastPlayed: null
    };
  }

  load() {
    try {
      const saved = localStorage.getItem(SAVE_KEY);

      if (!saved) {
        return this.createDefaultSave();
      }

      const parsed = JSON.parse(saved);

      return {
        ...this.createDefaultSave(),
        ...parsed
      };
    } catch (error) {
      console.warn("Save file could not be loaded:", error);
      return this.createDefaultSave();
    }
  }

  save() {
    try {
      this.data.lastPlayed = new Date().toISOString();

      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify(this.data)
      );

      return true;
    } catch (error) {
      console.warn("Game could not be saved:", error);
      return false;
    }
  }

  set(key, value) {
    this.data[key] = value;
    return this.save();
  }

  get(key) {
    return this.data[key];
  }

  unlockFighter(fighterId) {
    if (!this.data.unlockedFighters.includes(fighterId)) {
      this.data.unlockedFighters.push(fighterId);
      this.save();
    }
  }

  isFighterUnlocked(fighterId) {
    return this.data.unlockedFighters.includes(fighterId);
  }

  reset() {
    this.data = this.createDefaultSave();
    return this.save();
  }

  getAll() {
    return JSON.parse(JSON.stringify(this.data));
  }
}