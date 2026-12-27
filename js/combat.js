
import * as THREE from "three";

// =====================================
// COMBAT SETTINGS
// =====================================

export const combatMoves = {

    jab: {
        name: "Jab",
        damage: 5,
        stamina: 3,
        cooldown: 350,
        duration: 300,
        type: "punch"
    },

    cross: {
        name: "Cross",
        damage: 8,
        stamina: 5,
        cooldown: 500,
        duration: 400,
        type: "punch"
    },

    hook: {
        name: "Hook",
        damage: 10,
        stamina: 7,
        cooldown: 650,
        duration: 450,
        type: "punch"
    },

    uppercut: {
        name: "Uppercut",
        damage: 12,
        stamina: 9,
        cooldown: 800,
        duration: 500,
        type: "punch"
    },

    frontKick: {
        name: "Front Kick",
        damage: 9,
        stamina: 7,
        cooldown: 650,
        duration: 450,
        type: "kick"
    },

    roundKick: {
        name: "Round Kick",
        damage: 12,
        stamina: 10,
        cooldown: 850,
        duration: 550,
        type: "kick"
    },

    takedown: {
        name: "Takedown",
        damage: 8,
        stamina: 12,
        cooldown: 1200,
        duration: 700,
        type: "grapple"
    }

};


// =====================================
// COMBAT STATE
// =====================================

const combatants = new Map();

const MAX_HEALTH = 100;
const MAX_STAMINA = 100;

let combatEvents = [];


// =====================================
// REGISTER FIGHTER
// =====================================

export function registerCombatant(id, fighter) {

    combatants.set(id, {

        id,
        fighter,

        health: MAX_HEALTH,
        stamina: MAX_STAMINA,

        blocking: false,
        busy: false,

        cooldowns: {},

        lastMove: null

    });

    return getCombatant(id);

}


// =====================================
// GET FIGHTER STATE
// =====================================

export function getCombatant(id) {

    return combatants.get(id) || null;

}


// =====================================
// GET ALL COMBAT STATES
// =====================================

export function getCombatState() {

    return {

        combatants: Array.from(
            combatants.values()
        ),

        events: [...combatEvents]

    };

}


// =====================================
// DISTANCE CHECK
// =====================================

function getDistance(attacker, defender) {

    if (!attacker.position || !defender.position) {
        return Infinity;
    }

    return attacker.position.distanceTo(
        defender.position
    );

}


// =====================================
// BLOCKING
// =====================================

export function setBlocking(id, blocking) {

    const fighter = getCombatant(id);

    if (!fighter) return false;

    fighter.blocking = Boolean(blocking);

    return true;

}


// =====================================
// REGENERATE STAMINA
// =====================================

export function regenerateStamina(id, amount = 0.5) {

    const fighter = getCombatant(id);

    if (!fighter) return;

    fighter.stamina = Math.min(
        MAX_STAMINA,
        fighter.stamina + amount
    );

}


// =====================================
// EXECUTE ARCADE MOVE
// =====================================

export function executeMove(
    attackerId,
    defenderId,
    moveName,
    options = {}
) {

    const attacker = getCombatant(attackerId);
    const defender = getCombatant(defenderId);

    const move = combatMoves[moveName];

    if (!attacker || !defender || !move) {
        return {
            success: false,
            reason: "Invalid move or fighter."
        };
    }

    if (attacker.busy) {
        return {
            success: false,
            reason: "Fighter is recovering."
        };
    }

    if (attacker.health <= 0 || defender.health <= 0) {
        return {
            success: false,
            reason: "The match has ended."
        };
    }

    const now = Date.now();

    if (
        attacker.cooldowns[moveName] &&
        now < attacker.cooldowns[moveName]
    ) {

        return {
            success: false,
            reason: "Move is cooling down."
        };

    }

    if (attacker.stamina < move.stamina) {

        return {
            success: false,
            reason: "Not enough stamina."
        };

    }

    const distance = getDistance(
        options.attackerObject,
        options.defenderObject
    );

    const range = move.type === "kick" ? 2.8 : 2.2;

    if (distance > range) {

        return {
            success: false,
            reason: "Opponent is out of range."
        };

    }

    attacker.stamina -= move.stamina;
    attacker.busy = true;
    attacker.lastMove = moveName;

    attacker.cooldowns[moveName] =
        now + move.cooldown;

    // Arcade damage is reduced by blocking.

    let damage = move.damage;

    if (defender.blocking) {
        damage = Math.ceil(damage * 0.25);
    }

    defender.health = Math.max(
        0,
        defender.health - damage
    );

    const result = {

        success: true,
        move: move.name,
        attacker: attacker.id,
        defender: defender.id,
        damage,
        blocked: defender.blocking,
        defenderHealth: defender.health,
        attackerStamina: attacker.stamina

    };

    combatEvents.push(result);

    if (combatEvents.length > 30) {
        combatEvents.shift();
    }

    setTimeout(() => {

        attacker.busy = false;

    }, move.duration);

    return result;

}


// =====================================
// RESET COMBAT
// =====================================

export function resetCombat() {

    combatants.clear();
    combatEvents = [];

}


// =====================================
// END MATCH
// =====================================

export function isMatchOver() {

    for (const fighter of combatants.values()) {

        if (fighter.health <= 0) {
            return true;
        }

    }

    return false;

}


// =====================================
// GET MATCH WINNER
// =====================================

export function getMatchWinner() {

    for (const fighter of combatants.values()) {

        if (fighter.health <= 0) {

            return Array.from(
                combatants.values()
            ).find(
                opponent => opponent.id !== fighter.id
            ) || null;

        }

    }

    return null;

}
