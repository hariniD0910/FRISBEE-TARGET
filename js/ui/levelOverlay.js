/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Level Intro, Level Complete, Game Over & Victory Modal Controller
   ========================================================================== */

window.SkyboundLevelOverlay = (function () {
  "use strict";

  let modalEl, crestEl, titleEl, bodyEl, primaryBtn, secondaryBtn;

  function init() {
    modalEl = document.getElementById("preview-modal");
    crestEl = modalEl?.querySelector(".sb-modal__crest");
    titleEl = document.getElementById("modal-title");
    bodyEl = modalEl?.querySelector(".sb-modal__body");
    primaryBtn = document.getElementById("confirm-modal-btn");
    secondaryBtn = document.getElementById("cancel-modal-btn");

    window.SkyboundState.subscribe((newState, _prev, snap) => {
      const S = window.GAME_STATES;
      const level = window.SkyboundLevels[snap.currentLevelIndex] || window.SkyboundLevels[0];

      if (newState === S.LEVEL_COMPLETE) {
        showModal({
          crest: `LEVEL ${level.id} COMPLETE`,
          title: `${level.name} Cleared!`,
          body: `Score: ${snap.score.toLocaleString()} · Time: ${Math.round(snap.levelTimer)}s. Ready for the next floating garden?`,
          primaryText: "Next Level →",
          secondaryText: "Replay",
          onPrimary: () => {
            hideModal();
            window.SkyboundState.startLevel(snap.currentLevelIndex + 1);
          },
          onSecondary: () => {
            hideModal();
            window.SkyboundState.restartLevel();
          }
        });
      } else if (newState === S.GAME_OVER) {
        showModal({
          crest: "FLIGHT ENDED",
          title: snap.lastResult?.reason || "Try Again!",
          body: `You scored ${window.SkyboundTargets.getScore().toLocaleString()} in ${level.name}. Adjust your angle and try again!`,
          primaryText: "↻ Retry Level",
          secondaryText: "Main Menu",
          onPrimary: () => {
            hideModal();
            window.SkyboundState.restartLevel();
          },
          onSecondary: () => {
            hideModal();
            window.SkyboundState.goToMainMenu();
          }
        });
      } else if (newState === S.FINAL_VICTORY) {
        showModal({
          crest: "CHAMPION OF THE SKIES",
          title: "Celestial Crown Complete!",
          body: `Congratulations! You mastered all 5 floating gardens with a final score of ${snap.score.toLocaleString()}.`,
          primaryText: "Play Again",
          secondaryText: "Main Menu",
          onPrimary: () => {
            hideModal();
            window.SkyboundState.startLevel(0);
          },
          onSecondary: () => {
            hideModal();
            window.SkyboundState.goToMainMenu();
          }
        });
      }
    });
  }

  function showModal(opts) {
    if (!modalEl) return;
    if (crestEl) crestEl.textContent = opts.crest;
    if (titleEl) titleEl.textContent = opts.title;
    if (bodyEl) bodyEl.textContent = opts.body;

    if (primaryBtn) {
      primaryBtn.textContent = opts.primaryText;
      primaryBtn.onclick = opts.onPrimary;
    }
    if (secondaryBtn) {
      secondaryBtn.textContent = opts.secondaryText;
      secondaryBtn.onclick = opts.onSecondary;
    }

    modalEl.classList.add("is-open");
  }

  function hideModal() {
    if (modalEl) modalEl.classList.remove("is-open");
  }

  return { init, showModal, hideModal };
})();
