const STORAGE_KEY = "mma-game-progression";

const UPGRADE_STATS = [
  "power",
  "speed",
  "stamina",
  "technique",
  "defence"
];

export class ProgressionManager {
  constructor(fighterId) {
    this.fighterId = fighterId;
    this.data = this.load();
  }

  createDefaultData() {
    return {
      level: 1,
      experience: 0,
      experienceToNextLevel: 100,
      upgradePoints: 0,
      upgrades: {
        power: 0,
        speed: 0,
        stamina: 0,
        technique: 0,
        defence: 0
      }
    };
  }

  load() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );

      return saved[this.fighterId] || this.createDefaultData();
    } catch {
      return this.createDefaultData();
    }
  }

  save() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );

      saved[this.fighterId] = this.data;

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(saved)
      );

      return true;
    } catch (error) {
      console.warn("Progression could not be saved:", error);
      return false;
    }
  }

  addExperience(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;

    this.data.experience += Math.floor(amount);

    while (
      this.data.experience >=
      this.data.experienceToNextLevel
    ) {
      this.data.experience -=
        this.data.experienceToNextLevel;

      this.levelUp();
    }

    this.save();
  }

  levelUp() {
    this.data.level++;
    this.data.upgradePoints += 2;

    this.data.experienceToNextLevel = Math.floor(
      this.data.experienceToNextLevel * 1.25
    );
  }

  upgradeStat(stat) {
    if (!UPGRADE_STATS.includes(stat)) return false;
    if (this.data.upgradePoints <= 0) return false;

    this.data.upgrades[stat]++;
    this.data.upgradePoints--;

    this.save();
    return true;
  }

  getStatBonus(stat) {
    if (!UPGRADE_STATS.includes(stat)) return 0;

    return this.data.upgrades[stat] * 2;
  }

  getProgress() {
    return {
      ...this.data,
      experiencePercentage: Math.floor(
        (this.data.experience /
          this.data.experienceToNextLevel) * 100
      )
    };
  }

  reset() {
    this.data = this.createDefaultData();
    this.save();
  }
}