export class AudioManager {
  constructor() {
    this.context = null;
    this.masterVolume = 0.5;
    this.enabled = true;
    this.musicEnabled = true;
    this.initialised = false;
  }

  async initialise() {
    if (this.initialised) {
      if (this.context?.state === "suspended") {
        await this.context.resume();
      }
      return;
    }

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      console.warn("Web Audio is not supported.");
      return;
    }

    this.context = new AudioContextClass();
    this.initialised = true;

    if (this.context.state === "suspended") {
      await this.context.resume();
    }
  }

  setVolume(value) {
    this.masterVolume = Math.max(0, Math.min(1, value));
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
  }

  playTone(frequency, duration = 0.15, type = "sine") {
    if (!this.enabled || !this.context) return;

    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(
      this.masterVolume * 0.15,
      this.context.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      this.context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(this.context.destination);

    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }

  playMenuSelect() {
    this.playTone(650, 0.08);
  }

  playFightStart() {
    this.playTone(440, 0.2);
    setTimeout(() => this.playTone(660, 0.25), 220);
  }

  playRoundStart() {
    this.playTone(520, 0.18);
  }

  playHit() {
    this.playTone(110, 0.12, "triangle");
  }

  playBlock() {
    this.playTone(250, 0.1, "square");
  }

  playBell() {
    this.playTone(880, 0.5, "sine");
  }

  playWinner() {
    this.playTone(523, 0.2);
    setTimeout(() => this.playTone(659, 0.2), 220);
    setTimeout(() => this.playTone(784, 0.35), 440);
  }

  stop() {
    if (this.context && this.context.state !== "closed") {
      this.context.close();
    }

    this.context = null;
    this.initialised = false;
  }
}