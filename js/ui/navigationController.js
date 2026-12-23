/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Navigation Controller: Main Menu, Level Select, Settings, Pause & Confirm
   ========================================================================== */

window.SkyboundNavigation = (function () {
  "use strict";

  const S = window.GAME_STATES;
  let mainMenuEl, levelSelectEl, levelGridEl, settingsEl, pauseMenuEl;

  function showScreen(el, visible) {
    if (el) el.classList.toggle("is-visible", visible);
  }

  function renderLevelCards() {
    if (!levelGridEl) return;
    const snap = window.SkyboundState.getSnapshot();

    levelGridEl.innerHTML = window.SkyboundLevels.map((lvl, idx) => {
      const unlocked = idx <= snap.unlockedLevelIndex;
      const prog = snap.levelProgress[idx];
      const stars = "★".repeat(prog.stars) + "☆".repeat(3 - prog.stars);
      const lockClass = unlocked ? "" : "is-locked";
      const badge = unlocked ? `GARDEN 0${lvl.id}` : `🔒 LOCKED`;

      return `
        <button class="sb-level-card ${idx % 2 === 1 ? "sb-level-card--lavender" : ""} ${lockClass}"
                type="button" data-level-index="${idx}" ${unlocked ? "" : "disabled"}>
          <div class="sb-level-card__crest">
            <span class="sb-level-card__badge">${badge}</span>
            <span class="sb-level-card__stars">${stars}</span>
          </div>
          <h3 class="sb-level-card__title">${lvl.name}</h3>
          <p class="sb-level-card__sub">${lvl.subtitle} · Best: ${prog.bestScore}</p>
        </button>
      `;
    }).join("");

    levelGridEl.querySelectorAll("[data-level-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-level-index"));
        window.SkyboundState.startLevel(idx);
      });
    });
  }

  function confirmAction(title, body, onConfirm) {
    window.SkyboundLevelOverlay.showModal({
      crest: "CONFIRM ACTION",
      title,
      body,
      primaryText: "Confirm",
      secondaryText: "Cancel",
      onPrimary: () => {
        window.SkyboundLevelOverlay.hideModal();
        onConfirm();
      },
      onSecondary: () => {
        window.SkyboundLevelOverlay.hideModal();
      }
    });
  }

  function init() {
    mainMenuEl = document.getElementById("main-menu-screen");
    levelSelectEl = document.getElementById("level-select-screen");
    levelGridEl = document.getElementById("level-select-grid");
    settingsEl = document.getElementById("settings-screen");
    pauseMenuEl = document.getElementById("pause-menu-screen");

    // Main Menu buttons
    document.getElementById("menu-play-btn")?.addEventListener("click", () => {
      const snap = window.SkyboundState.getSnapshot();
      window.SkyboundState.startLevel(snap.unlockedLevelIndex);
    });

    document.getElementById("menu-levels-btn")?.addEventListener("click", () => {
      window.SkyboundState.goToLevelSelect();
    });

    document.getElementById("menu-settings-btn")?.addEventListener("click", () => {
      showScreen(mainMenuEl, false);
      showScreen(settingsEl, true);
    });

    // Level Select back
    document.getElementById("levels-back-btn")?.addEventListener("click", () => {
      window.SkyboundState.goToMainMenu();
    });

    // Settings back
    document.getElementById("settings-back-btn")?.addEventListener("click", () => {
      showScreen(settingsEl, false);
      showScreen(mainMenuEl, true);
    });

    // Pause Menu buttons
    document.getElementById("pause-resume-btn")?.addEventListener("click", () => {
      window.SkyboundState.resumeGame();
    });

    document.getElementById("pause-restart-btn")?.addEventListener("click", () => {
      confirmAction(
        "Restart Level?",
        "Your current throw progress and score for this level will be reset.",
        () => window.SkyboundState.restartLevel()
      );
    });

    document.getElementById("pause-menu-btn")?.addEventListener("click", () => {
      confirmAction(
        "Return to Main Menu?",
        "Unsaved progress in the current level will be lost.",
        () => window.SkyboundState.goToMainMenu()
      );
    });

    // Volume sliders
    document.getElementById("setting-sfx-vol")?.addEventListener("input", (e) => {
      window.SkyboundAudio?.setSfxVolume(Number(e.target.value) / 100);
    });
    document.getElementById("setting-music-vol")?.addEventListener("input", (e) => {
      window.SkyboundAudio?.setMusicVolume(Number(e.target.value) / 100);
    });

    // Button click SFX
    document.addEventListener("click", (e) => {
      if (e.target.closest("button")) {
        window.SkyboundAudio?.playClick();
      }
    });

    // Sync screens with SkyboundState
    window.SkyboundState.subscribe((newState) => {
      if (newState === S.LEVEL_COMPLETE) window.SkyboundAudio?.playLevelComplete();
      if (newState === S.FINAL_VICTORY) window.SkyboundAudio?.playVictory();
      showScreen(mainMenuEl, newState === S.MAIN_MENU);
      showScreen(levelSelectEl, newState === S.LEVEL_SELECT);
      showScreen(pauseMenuEl, newState === S.PAUSED);
      showScreen(settingsEl, false);

      if (newState === S.LEVEL_SELECT) {
        renderLevelCards();
      }
    });
  }

  return { init, confirmAction };
})();
