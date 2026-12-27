import * as THREE from "three";

import { Arena } from "./arena.js";
import { FightCamera } from "./camera.js";
import { GameRenderer } from "./renderer.js";
import { ControlsManager } from "./controls.js";
import { Fighter } from "./fighter.js";
import { MatchManager } from "./match.js";
import { GameUI } from "./ui.js";
import { EffectsManager } from "./effects.js";
import { AudioManager } from "./audio.js";

import {
  registerCombatant,
  getCombatant,
  executeMove,
  setBlocking,
  regenerateStamina,
  resetCombat
} from "./combat.js";

export function startGame(config = {}) {
  const container = document.getElementById("game-container");

  if (!container) {
    console.error("Game container not found.");
    return null;
  }

  let running = true;
  let paused = false;
  let previousTime = 0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x10131a);

  const camera = new THREE.PerspectiveCamera(
    50,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  const renderer = new GameRenderer(
    container,
    config.graphics || "high"
  );

  const arena = new Arena(scene);

  const fightCamera = new FightCamera(camera);
  const effects = new EffectsManager(scene, camera);
  const controls = new ControlsManager();
  const audio = new AudioManager();
  const ui = new GameUI();

  const player1 = new Fighter(scene, {
    id: "player1",
    color: 0x2678db
  });

  const player2 = new Fighter(scene, {
    id: "player2",
    color: 0xd83c3c
  });

  player1.setPosition(-2, 0, 0);
  player2.setPosition(2, 0, 0);

  registerCombatant("player1");
  registerCombatant("player2");

  const match = new MatchManager({
    player1Id: "player1",
    player2Id: "player2",
    rounds: config.rounds || 3,

    onUpdate(state) {
      ui.update(
        state,
        getCombatant("player1"),
        getCombatant("player2")
      );
    },

    onMatchEnd(result) {
      ui.showWinner(
        result.winner === "player1"
          ? config.player1?.name || "Player 1"
          : result.winner === "player2"
            ? config.player2?.name || "Player 2"
            : null
      );

      audio.playWinner();
    }
  });

  function handlePlayerInput(id, input, opponent) {
    const fighter = id === "player1" ? player1 : player2;

    const movement = new THREE.Vector3();

    if (input.up) movement.z -= 1;
    if (input.down) movement.z += 1;
    if (input.left) movement.x -= 1;
    if (input.right) movement.x += 1;

    if (movement.length() > 0) {
      movement.normalize();
      fighter.move(movement, 4);
    }

    fighter.faceOpponent(opponent);

    setBlocking(id, input.block);

    if (input.jab) {
      executeMove(id, opponent.id, "jab", {
        attackerObject: fighter,
        defenderObject: opponent
      });
    }

    if (input.kick) {
      executeMove(id, opponent.id, "frontKick", {
        attackerObject: fighter,
        defenderObject: opponent
      });
    }

    if (input.attack) {
      executeMove(id, opponent.id, "cross", {
        attackerObject: fighter,
        defenderObject: opponent
      });
    }
  }

  function update(deltaTime) {
    if (!running || paused) return;

    const input1 = controls.getPlayer1Input();
    const input2 = config.mode === "local"
      ? controls.getPlayer2Input()
      : null;

    handlePlayerInput("player1", input1, player2);

    if (input2) {
      handlePlayerInput("player2", input2, player1);
    }

    player1.update(deltaTime);
    player2.update(deltaTime);

    fightCamera.update(player1, player2, deltaTime);
    effects.update(deltaTime);
    match.update(deltaTime);

    regenerateStamina("player1", deltaTime * 5);
    regenerateStamina("player2", deltaTime * 5);

    renderer.render(scene, camera);
  }

  function animate(time) {
    if (!running) return;

    const deltaTime = Math.min(
      (time - previousTime) / 1000 || 0,
      0.05
    );

    previousTime = time;

    update(deltaTime);
    requestAnimationFrame(animate);
  }

  match.start();
  audio.initialise();
  requestAnimationFrame(animate);

  return {
    pauseGame() {
      paused = true;
      controls.disable();
      match.pause();
      ui.showPause();
    },

    resumeGame() {
      paused = false;
      controls.enable();
      match.resume();
      ui.hidePause();
      previousTime = performance.now();
    },

    stopGame() {
      running = false;

      controls.destroy();
      audio.stop();
      effects.clear();
      arena.destroy();

      player1.destroy();
      player2.destroy();

      renderer.destroy();
      resetCombat();
    }
  };
}