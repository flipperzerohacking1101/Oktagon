export class MenuManager {
  constructor() {
    this.currentScreen = "main";

    this.screens = {
      main: document.getElementById("main-menu"),
      selection: document.getElementById("fighter-selection"),
      settings: document.getElementById("settings-menu"),
      game: document.getElementById("game-screen")
    };

    this.showScreen("main");
  }

  showScreen(screenName) {
    const screen = this.screens[screenName];

    if (!screen) {
      console.warn(`Screen not found: ${screenName}`);
      return;
    }

    Object.values(this.screens).forEach((element) => {
      if (element) {
        element.classList.remove("active");
      }
    });

    screen.classList.add("active");
    this.currentScreen = screenName;
  }

  showMainMenu() {
    this.showScreen("main");
  }

  showFighterSelection() {
    this.showScreen("selection");
  }

  showSettings() {
    this.showScreen("settings");
  }

  showGame() {
    this.showScreen("game");
  }

  getCurrentScreen() {
    return this.currentScreen;
  }
}