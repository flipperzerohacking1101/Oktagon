import {
  getCombatant,
  isMatchOver,
  getMatchWinner,
  regenerateStamina
} from "./combat.js";

export class MatchManager {
  constructor({
    player1Id = "player1",
    player2Id = "player2",
    rounds = 3,
    roundDuration = 180,
    breakDuration = 15,
    onUpdate = () => {},
    onRoundEnd = () => {},
    onMatchEnd = () => {}
  } = {}) {
    this.player1Id = player1Id;
    this.player2Id = player2Id;

    this.totalRounds = rounds;
    this.roundDuration = roundDuration;
    this.breakDuration = breakDuration;

    this.onUpdate = onUpdate;
    this.onRoundEnd = onRoundEnd;
    this.onMatchEnd = onMatchEnd;

    this.round = 1;
    this.timeRemaining = roundDuration;
    this.breakRemaining = breakDuration;

    this.status = "ready";
    this.winner = null;
    this.result = null;
  }

  start() {
    if (this.status !== "ready") return;

    this.status = "running";
    this.notify();
  }

  update(deltaTime) {
    if (!Number.isFinite(deltaTime) || deltaTime <= 0) return;

    if (this.status === "running") {
      this.timeRemaining = Math.max(
        0,
        this.timeRemaining - deltaTime
      );

      // Check whether combat has already ended.
      if (isMatchOver()) {
        const winnerId = getMatchWinner();

        this.finishMatch(
          winnerId,
          winnerId ? "finish" : "draw"
        );

        return;
      }

      // Time has expired.
      if (this.timeRemaining <= 0) {
        this.endRound("time");
        return;
      }

      this.notify();
    }

    else if (this.status === "break") {
      this.breakRemaining = Math.max(
        0,
        this.breakRemaining - deltaTime
      );

      if (this.breakRemaining <= 0) {
        this.startNextRound();
      } else {
        this.notify();
      }
    }
  }

  endRound(reason = "time") {
    if (this.status !== "running") return;

    const player1 = getCombatant(this.player1Id);
    const player2 = getCombatant(this.player2Id);

    if (!player1 || !player2) {
      this.finishMatch(null, "error");
      return;
    }

    const roundResult = this.getRoundResult(player1, player2);

    this.onRoundEnd({
      round: this.round,
      reason,
      ...roundResult
    });

    if (this.round >= this.totalRounds) {
      this.finishMatch(
        this.getOverallWinner(player1, player2),
        "decision"
      );
      return;
    }

    this.status = "break";
    this.breakRemaining = this.breakDuration;

    this.notify();
  }

  startNextRound() {
    if (this.status !== "break") return;

    this.round++;
    this.timeRemaining = this.roundDuration;

    // Give both fighters a stamina recovery between rounds.
    regenerateStamina(this.player1Id, 100);
    regenerateStamina(this.player2Id, 100);

    this.status = "running";
    this.notify();
  }

  getRoundResult(player1, player2) {
    if (player1.health > player2.health) {
      return { winner: this.player1Id };
    }

    if (player2.health > player1.health) {
      return { winner: this.player2Id };
    }

    return { winner: null };
  }

  getOverallWinner(player1, player2) {
    if (player1.health > player2.health) {
      return this.player1Id;
    }

    if (player2.health > player1.health) {
      return this.player2Id;
    }

    return null;
  }

  finishMatch(winnerId, result = "decision") {
    if (this.status === "finished") return;

    this.status = "finished";
    this.winner = winnerId;
    this.result = result;

    const matchData = {
      winner: winnerId,
      result,
      roundsCompleted: this.round,
      player1: getCombatant(this.player1Id),
      player2: getCombatant(this.player2Id)
    };

    this.onMatchEnd(matchData);
    this.notify();
  }

  pause() {
    if (this.status === "running" || this.status === "break") {
      this.previousStatus = this.status;
      this.status = "paused";
      this.notify();
    }
  }

  resume() {
    if (this.status === "paused") {
      this.status = this.previousStatus || "running";
      this.notify();
    }
  }

  reset() {
    this.round = 1;
    this.timeRemaining = this.roundDuration;
    this.breakRemaining = this.breakDuration;

    this.status = "ready";
    this.winner = null;
    this.result = null;

    this.notify();
  }

  getState() {
    return {
      round: this.round,
      totalRounds: this.totalRounds,
      timeRemaining: Math.ceil(this.timeRemaining),
      breakRemaining: Math.ceil(this.breakRemaining),
      status: this.status,
      winner: this.winner,
      result: this.result
    };
  }

  notify() {
    this.onUpdate(this.getState());
  }
}