export class GameUI {
  constructor() {
    this.elements = {
      timer: document.getElementById("timer"),
      round: document.getElementById("round"),
      player1Health: document.getElementById("player1-health"),
      player2Health: document.getElementById("player2-health"),
      player1Stamina: document.getElementById("player1-stamina"),
      player2Stamina: document.getElementById("player2-stamina"),
      announcement: document.getElementById("fight-announcement"),
      winner: document.getElementById("winner-screen"),
      winnerText: document.getElementById("winner-text"),
      pauseScreen: document.getElementById("pause-screen")
    };
  }

  update(matchState, player1, player2) {
    this.updateTimer(matchState.timeRemaining);
    this.updateRound(matchState.round, matchState.totalRounds);

    this.updateBar(
      this.elements.player1Health,
      player1?.health
    );

    this.updateBar(
      this.elements.player2Health,
      player2?.health
    );

    this.updateBar(
      this.elements.player1Stamina,
      player1?.stamina
    );

    this.updateBar(
      this.elements.player2Stamina,
      player2?.stamina
    );
  }

  updateTimer(seconds) {
    if (!this.elements.timer) return;

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    this.elements.timer.textContent =
      `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  updateRound(round, totalRounds) {
    if (!this.elements.round) return;

    this.elements.round.textContent =
      `ROUND ${round} / ${totalRounds}`;
  }

  updateBar(element, value) {
    if (!element || value === undefined) return;

    const percentage = Math.max(0, Math.min(100, value));

    element.style.width = `${percentage}%`;
  }

  announce(message, duration = 2000) {
    const element = this.elements.announcement;
    if (!element) return;

    element.textContent = message;
    element.classList.add("active");

    setTimeout(() => {
      element.classList.remove("active");
    }, duration);
  }

  showWinner(winnerName) {
    if (this.elements.winnerText) {
      this.elements.winnerText.textContent =
        winnerName ? `${winnerName} WINS!` : "DRAW!";
    }

    this.elements.winner?.classList.add("active");
  }

  hideWinner() {
    this.elements.winner?.classList.remove("active");
  }

  showPause() {
    this.elements.pauseScreen?.classList.add("active");
  }

  hidePause() {
    this.elements.pauseScreen?.classList.remove("active");
  }
}