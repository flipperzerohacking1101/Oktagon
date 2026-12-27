const STORAGE_KEY = "mma-game-career";

export class CareerManager {
  constructor(fighter) {
    this.fighter = fighter;
    this.data = this.load();
  }

  createDefaultData() {
    return {
      fighterId: this.fighter.id,
      wins: 0,
      losses: 0,
      draws: 0,
      titleWins: 0,
      champion: false,
      fightHistory: []
    };
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return this.createDefaultData();

      const allCareers = JSON.parse(saved);

      return allCareers[this.fighter.id] ||
        this.createDefaultData();
    } catch (error) {
      console.warn("Could not load career:", error);
      return this.createDefaultData();
    }
  }

  save() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );

      saved[this.fighter.id] = this.data;

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(saved)
      );
    } catch (error) {
      console.warn("Could not save career:", error);
    }
  }

  recordFight(opponent, result, method = "decision") {
    if (!["win", "loss", "draw"].includes(result)) {
      return false;
    }

    if (result === "win") this.data.wins++;
    if (result === "loss") this.data.losses++;
    if (result === "draw") this.data.draws++;

    this.data.fightHistory.push({
      opponent: opponent.name,
      result,
      method,
      date: new Date().toISOString()
    });

    this.save();
    return true;
  }

  awardChampionship() {
    this.data.champion = true;
    this.data.titleWins++;
    this.save();
  }

  getRecord() {
    return {
      wins: this.data.wins,
      losses: this.data.losses,
      draws: this.data.draws,
      total: (
        this.data.wins +
        this.data.losses +
        this.data.draws
      )
    };
  }

  getWinPercentage() {
    const total = this.getRecord().total;

    if (total === 0) return 0;

    return Math.round(
      (this.data.wins / total) * 100
    );
  }

  getFightHistory() {
    return [...this.data.fightHistory].reverse();
  }

  getData() {
    return structuredClone(this.data);
  }

  reset() {
    this.data = this.createDefaultData();
    this.save();
  }
}