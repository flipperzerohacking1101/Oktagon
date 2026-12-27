
import {
    fighters,
    getRandomFighter,
    getOverallRating,
    getFightingStyleDescription
} from "./fighters.js";

// =====================================
// GAME STATE
// =====================================

let gameMode = "cpu";
let selectedFighter = fighters[0];
let selectedDivision = "all";
let gameInstance = null;

const settings = {
    difficulty: "normal",
    arena: "octagon",
    rounds: "3",
    volume: 70,
    graphics: "high",
    camera: "normal"
};


// =====================================
// ELEMENT HELPER
// =====================================

function get(id) {
    return document.getElementById(id);
}

function showScreen(screenId) {

    const screens = [
        "main-menu",
        "selection-screen",
        "settings-screen",
        "game-screen"
    ];

    screens.forEach(id => {
        const element = get(id);

        if (element) {
            element.classList.toggle(
                "hidden",
                id !== screenId
            );
        }
    });

}


// =====================================
// MAIN MENU
// =====================================

function setupMenu() {

    get("cpu-button")?.addEventListener("click", () => {

        gameMode = "cpu";
        openFighterSelection();

    });

    get("local-button")?.addEventListener("click", () => {

        gameMode = "local";
        openFighterSelection();

    });

    get("settings-button")?.addEventListener("click", () => {

        loadSettings();
        showScreen("settings-screen");

    });

    get("settings-back")?.addEventListener("click", () => {

        showScreen("main-menu");

    });

    get("selection-back")?.addEventListener("click", () => {

        showScreen("main-menu");

    });

}


// =====================================
// FIGHTER SELECTION
// =====================================

function openFighterSelection() {

    selectedFighter = fighters[0];

    renderFighters();
    updateFighterPreview();

    showScreen("selection-screen");

}

function renderFighters() {

    const grid = get("fighter-grid");

    if (!grid) return;

    grid.innerHTML = "";

    const availableFighters = selectedDivision === "all"
        ? fighters
        : fighters.filter(
            fighter => fighter.division === selectedDivision
        );

    if (get("fighter-count")) {
        get("fighter-count").textContent =
            `${availableFighters.length} Fighters`;
    }

    availableFighters.forEach(fighter => {

        const card = document.createElement("button");

        card.className = "fighter-card";

        card.innerHTML = `
            <div class="fighter-avatar"
                 style="background:${fighter.kit}">
                <span>${fighter.name.split(" ").map(n => n[0]).join("")}</span>
            </div>

            <h3>${fighter.name}</h3>

            <p>${fighter.division}</p>

            <p>${fighter.style}</p>

            <strong>OVR ${getOverallRating(fighter)}</strong>
        `;

        if (fighter.id === selectedFighter.id) {
            card.classList.add("selected");
        }

        card.addEventListener("click", () => {

            selectedFighter = fighter;

            renderFighters();
            updateFighterPreview();

        });

        grid.appendChild(card);

    });

}


// =====================================
// FIGHTER PREVIEW
// =====================================

function updateFighterPreview() {

    const fighter = selectedFighter;

    if (!fighter) return;

    if (get("fighter-name")) {
        get("fighter-name").textContent = fighter.name;
    }

    if (get("fighter-style")) {
        get("fighter-style").textContent =
            fighter.style;
    }

    if (get("fighter-division")) {
        get("fighter-division").textContent =
            fighter.division;
    }

    const stats = [
        ["striking", fighter.striking],
        ["wrestling", fighter.wrestling],
        ["grappling", fighter.grappling],
        ["speed", fighter.speed],
        ["power", fighter.power],
        ["stamina", fighter.stamina]
    ];

    stats.forEach(([name, value]) => {

        const element = get(`stat-${name}`);

        if (element) {
            element.textContent = value;
        }

        const bar = get(`bar-${name}`);

        if (bar) {
            bar.style.width = `${value}%`;
        }

    });

    if (get("fighter-overall")) {
        get("fighter-overall").textContent =
            getOverallRating(fighter);
    }

    if (get("fighter-description")) {
        get("fighter-description").textContent =
            getFightingStyleDescription(fighter.style);
    }

}


// =====================================
// START FIGHT
// =====================================

function setupFightButton() {

    get("start-fight")?.addEventListener("click", startFight);

}

async function startFight() {

    const opponent = getRandomFighter(selectedFighter.id);

    const config = {
        mode: gameMode,
        player1: selectedFighter,
        player2: opponent,
        difficulty: settings.difficulty,
        arena: settings.arena,
        rounds: Number(settings.rounds),
        volume: settings.volume,
        graphics: settings.graphics,
        camera: settings.camera
    };

    showScreen("game-screen");

    const container = get("game-container");

    if (container) {
        container.innerHTML = `
            <div class="loading-message">
                <h2>PREPARING ARENA</h2>
                <p>Loading fighters...</p>
            </div>
        `;
    }

    try {

        const gameModule = await import("./game.js");

        gameInstance = gameModule.startGame(config);

    } catch (error) {

        console.error("Game loading error:", error);

        if (container) {
            container.innerHTML = `
                <div class="loading-message">
                    <h2>GAME ENGINE NOT READY</h2>
                    <p>We'll connect the 3D game engine in the next files.</p>
                </div>
            `;
        }

    }

}


// =====================================
// SETTINGS
// =====================================

function loadSettings() {

    if (get("graphics-quality")) {
        get("graphics-quality").value = settings.graphics;
    }

    if (get("sound-volume")) {
        get("sound-volume").value = settings.volume;
    }

    if (get("camera-distance")) {
        get("camera-distance").value = settings.camera;
    }

}

function setupSettings() {

    get("save-settings")?.addEventListener("click", () => {

        if (get("graphics-quality")) {
            settings.graphics =
                get("graphics-quality").value;
        }

        if (get("sound-volume")) {
            settings.volume =
                Number(get("sound-volume").value);
        }

        if (get("camera-distance")) {
            settings.camera =
                get("camera-distance").value;
        }

        if (get("difficulty")) {
            settings.difficulty =
                get("difficulty").value;
        }

        if (get("arena")) {
            settings.arena =
                get("arena").value;
        }

        if (get("rounds")) {
            settings.rounds =
                get("rounds").value;
        }

        showScreen("main-menu");

    });

}


// =====================================
// PAUSE AND QUIT
// =====================================

function setupGameControls() {

    get("pause-fight")?.addEventListener("click", () => {

        if (gameInstance?.pauseGame) {
            gameInstance.pauseGame();
        }

    });

    get("resume-fight")?.addEventListener("click", () => {

        if (gameInstance?.resumeGame) {
            gameInstance.resumeGame();
        }

    });

    get("quit-fight")?.addEventListener("click", () => {

        stopCurrentGame();
        showScreen("main-menu");

    });

    get("return-menu")?.addEventListener("click", () => {

        stopCurrentGame();
        showScreen("main-menu");

    });

}

function stopCurrentGame() {

    if (gameInstance?.stopGame) {
        gameInstance.stopGame();
    }

    gameInstance = null;

}


// =====================================
// KEYBOARD SUPPORT
// =====================================

document.addEventListener("keydown", event => {

    const gameScreen = get("game-screen");

    if (!gameScreen ||
        gameScreen.classList.contains("hidden")) {
        return;
    }

    if (
        event.code === "Space" ||
        event.code.startsWith("Arrow")
    ) {
        event.preventDefault();
    }

});


// =====================================
// INITIALISE
// =====================================

function initialiseGame() {

    setupMenu();
    setupSettings();
    setupFightButton();
    setupGameControls();

    showScreen("main-menu");

    console.log("MMA Game initialised!");
    console.log(`${fighters.length} fighters loaded.`);

}

initialiseGame();
