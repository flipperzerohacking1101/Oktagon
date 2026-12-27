export class TrainingManager {
  constructor() {
    this.stats = {
      movesUsed: 0,
      successfulMoves: 0,
      blocksUsed: 0,
      trainingTime: 0
    };

    this.status = "ready";
  }

  start() {
    this.resetStats();
    this.status = "running";
  }

  update(deltaTime) {
    if (this.status !== "running") return;

    if (!Number.isFinite(deltaTime) || deltaTime <= 0) {
      return;
    }

    this.stats.trainingTime += deltaTime;
  }

  recordMove(successful = false) {
    if (this.status !== "running") return;

    this.stats.movesUsed++;

    if (successful) {
      this.stats.successfulMoves++;
    }
  }

  recordBlock() {
    if (this.status !== "running") return;

    this.stats.blocksUsed++;
  }

  getAccuracy() {
    if (this.stats.movesUsed === 0) return 0;

    return Math.round(
      (this.stats.successfulMoves /
        this.stats.movesUsed) * 100
    );
  }

  getStats() {
    return {
      ...this.stats,
      accuracy: this.getAccuracy(),
      trainingTime: Math.floor(this.stats.trainingTime)
    };
  }

  pause() {
    if (this.status === "running") {
      this.status = "paused";
    }
  }

  resume() {
    if (this.status === "paused") {
      this.status = "running";
    }
  }

  stop() {
    this.status = "finished";
  }

  resetStats() {
    this.stats = {
      movesUsed: 0,
      successfulMoves: 0,
      blocksUsed: 0,
      trainingTime: 0
    };
  }
}