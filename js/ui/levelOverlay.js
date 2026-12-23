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
        const res = snap.lastResult || {};
        const starsText = "★".repeat(res.stars || 1) + "☆".repeat(3 - (res.stars || 1));
        const progressDots = snap.levelProgress
          .map((p, i) => (p.completed ? `●${i + 1}` : i <= snap.unlockedLevelIndex ? `○${i + 1}` : `🔒${i + 1}`))
          .join("  ");

        showModal({
          crest: `LEVEL ${level.id} COMPLETE · ${starsText}`,
          title: `${level.name} Cleared!`,
          body: `Score: ${snap.score.toLocaleString()} · Best: ${(res.bestScore || snap.score).toLocaleString()} · Time: ${Math.round(snap.levelTimer)}s\nProgress: ${progressDots}`,
          primaryText: "Next Level →",
          secondaryText: "Retry",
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
        const totalStars = snap.levelProgress.reduce((sum, p) => sum + p.stars, 0);
        const totalBest = snap.levelProgress.reduce((sum, p) => sum + p.bestScore, 0);
        showModal({
          crest: `CHAMPION OF THE SKIES · ${totalStars}/15 ★`,
          title: "Celestial Crown Complete!",
          body: `All 5 Floating Gardens mastered! Final Score: ${snap.score.toLocaleString()} · Total Best Score: ${totalBest.toLocaleString()}.`,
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
