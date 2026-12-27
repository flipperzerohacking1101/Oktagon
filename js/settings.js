const DEFAULT_SETTINGS = {
  difficulty: "normal",
  graphics: "high",
  volume: 0.5,
  music: true,
  soundEffects: true,
  camera: "normal",
  rounds: 3
};

const STORAGE_KEY = "mma-game-settings";

export class SettingsManager {
  constructor() {
    this.settings = this.load();
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return { ...DEFAULT_SETTINGS };
      }

      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(saved)
      };
    } catch (error) {
      console.warn("Could not load settings:", error);
      return { ...DEFAULT_SETTINGS };
    }
  }

  save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(this.settings)
      );
    } catch (error) {
      console.warn("Could not save settings:", error);
    }
  }

  get(key) {
    return this.settings[key];
  }

  set(key, value) {
    if (!(key in DEFAULT_SETTINGS)) return false;

    this.settings[key] = value;
    this.save();

    return true;
  }

  getAll() {
    return { ...this.settings };
  }

  reset() {
    this.settings = { ...DEFAULT_SETTINGS };
    this.save();
  }
}