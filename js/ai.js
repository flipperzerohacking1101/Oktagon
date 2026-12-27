
import {
    combatMoves,
    getCombatant
} from "./combat.js";


// =====================================
// CPU DIFFICULTY SETTINGS
// =====================================

const difficultySettings = {

    easy: {
        reactionTime: 1.5,
        aggression: 0.35,
        defence: 0.25,
        accuracy: 0.55
    },

    normal: {
        reactionTime: 0.9,
        aggression: 0.6,
        defence: 0.5,
        accuracy: 0.75
    },

    hard: {
        reactionTime: 0.5,
        aggression: 0.8,
        defence: 0.75,
        accuracy: 0.9
    }

};


// =====================================
// CPU CLASS
// =====================================

export class CPUOpponent {

    constructor(fighter, difficulty = "normal") {

        this.fighter = fighter;

        this.settings =
            difficultySettings[difficulty] ||
            difficultySettings.normal;

        this.timer = 0;

        this.nextDecision =
            this.settings.reactionTime;

        this.currentAction = "idle";

        this.target = null;

    }


    // =================================
    // SET TARGET
    // =================================

    setTarget(target) {

        this.target = target;

    }


    // =================================
    // UPDATE CPU
    // =================================

    update(delta, player, combatOptions = {}) {

        if (!this.fighter || !player) return null;

        this.timer += delta;

        if (this.timer < this.nextDecision) {
            return null;
        }

        this.timer = 0;

        this.nextDecision =
            this.settings.reactionTime *
            (0.8 + Math.random() * 0.4);

        return this.makeDecision(
            player,
            combatOptions
        );

    }


    // =================================
    // MAKE DECISION
    // =================================

    makeDecision(player, options = {}) {

        const ownCombat = getCombatant(
            options.cpuId
        );

        const playerCombat = getCombatant(
            options.playerId
        );

        if (!ownCombat || !playerCombat) {
            return {
                action: "idle"
            };
        }

        if (ownCombat.health <= 0) {
            return {
                action: "idle"
            };
        }

        if (playerCombat.health <= 0) {
            return {
                action: "idle"
            };
        }

        const distance = this.fighter.model.position
            .distanceTo(player.model.position);

        // Recover stamina when needed.

        if (ownCombat.stamina < 20) {

            return {
                action: "recover"
            };

        }

        // Decide whether to defend.

        if (
            playerCombat.lastMove &&
            Math.random() < this.settings.defence
        ) {

            return {
                action: "block"
            };

        }

        // Move closer when too far away.

        if (distance > 2.5) {

            return {
                action: "approach"
            };

        }

        // Move away if extremely close.

        if (distance < 1.2 &&
            Math.random() > 0.6) {

            return {
                action: "retreat"
            };

        }

        // Decide whether to attack.

        if (Math.random() > this.settings.aggression) {

            return {
                action: "idle"
            };

        }

        return this.chooseAttack(ownCombat);

    }


    // =================================
    // CHOOSE ATTACK
    // =================================

    chooseAttack(combatant) {

        const style = this.fighter.data.style;

        let availableMoves = [];

        if (style === "Boxer") {

            availableMoves = [
                "jab",
                "cross",
                "hook",
                "uppercut"
            ];

        } else if (style === "Kickboxer") {

            availableMoves = [
                "jab",
                "cross",
                "frontKick",
                "roundKick"
            ];

        } else if (style === "Wrestler") {

            availableMoves = [
                "jab",
                "cross",
                "takedown"
            ];

        } else if (style === "BJJ Specialist") {

            availableMoves = [
                "jab",
                "takedown"
            ];

        } else {

            availableMoves = [
                "jab",
                "cross",
                "hook",
                "frontKick",
                "takedown"
            ];

        }

        const usableMoves = availableMoves.filter(
            moveName => {

                const move = combatMoves[moveName];

                return (
                    combatant.stamina >= move.stamina &&
                    (!combatant.cooldowns[moveName] ||
                    Date.now() >= combatant.cooldowns[moveName])
                );

            }
        );

        if (usableMoves.length === 0) {
            return {
                action: "recover"
            };
        }

        const chosenMove =
            usableMoves[
                Math.floor(
                    Math.random() * usableMoves.length
                )
            ];

        return {
            action: "attack",
            move: chosenMove
        };

    }


    // =================================
    // RESET CPU
    // =================================

    reset() {

        this.timer = 0;
        this.currentAction = "idle";

    }

}


// =====================================
// EXPORT DIFFICULTIES
// =====================================

export function getDifficulties() {

    return Object.keys(difficultySettings);

}
