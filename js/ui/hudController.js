/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Gameplay HUD Controller (Reads Directly from Actual Game State)
   ========================================================================== */

window.SkyboundHUD = (function () {
  "use strict";

  let hudEl, levelNameEl, scoreEl, timeEl, throwsEl, targetsEl, targetBarEl, windEl, windArrowEl, windTextEl, pauseBtn, restartBtn;
  let displayedScore = 0;

  function init() {
    hudEl = document.getElementById("gameplay-hud");
    levelNameEl = document.getElementById("hud-level-name");
    scoreEl = document.getElementById("hud-score");
    timeEl = document.getElementById("hud-time");
    throwsEl = document.getElementById("hud-throws");
    targetsEl = document.getElementById("hud-targets");
    targetBarEl = document.getElementById("hud-target-bar");
    windEl = document.getElementById("hud-wind");
    windArrowEl = document.getElementById("hud-wind-arrow");
    windTextEl = document.getElementById("hud-wind-text");
    pauseBtn = document.getElementById("hud-pause-btn");
    restartBtn = document.getElementById("hud-restart-btn");

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        const current = window.SkyboundState.getState();
        if (current === window.GAME_STATES.PLAYING) {
          window.SkyboundState.pauseGame();
          pauseBtn.textContent = "▶ Resume";
        } else if (current === window.GAME_STATES.PAUSED) {
          window.SkyboundState.resumeGame();
          pauseBtn.textContent = "⏸ Pause";
        }
      });
    }

    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        window.SkyboundState.restartLevel();
        if (pauseBtn) pauseBtn.textContent = "⏸ Pause";
      });
    }

    window.SkyboundState.subscribe((newState) => {
      const visible =
        newState === window.GAME_STATES.PLAYING ||
        newState === window.GAME_STATES.PAUSED;
      if (hudEl) {
        hudEl.classList.toggle("is-visible", visible);
      }
      if (newState === window.GAME_STATES.PLAYING && pauseBtn) {
        pauseBtn.textContent = "⏸ Pause";
      }
    });
  }

  function update(dt) {
    if (!hudEl || !hudEl.classList.contains("is-visible")) return;

    const snap = window.SkyboundState.getSnapshot();
    const level = window.SkyboundLevels[snap.currentLevelIndex] || window.SkyboundLevels[0];

    // 1. Current level name
    if (levelNameEl) {
      levelNameEl.textContent = `LV ${level.id} · ${level.name}`;
    }

    // 2. Smoothly animated score from actual target manager state
    const actualScore = window.SkyboundTargets.getScore();
    displayedScore += (actualScore - displayedScore) * Math.min(1, dt * 10);
    if (Math.abs(actualScore - displayedScore) < 0.5) displayedScore = actualScore;
    if (scoreEl) {
      scoreEl.textContent = Math.round(displayedScore).toLocaleString();
    }

    // 3. Remaining time
    const timeLimit = level.timeLimit ?? 60;
    const remainingTime = Math.max(0, Math.ceil(timeLimit - snap.levelTimer));
    if (timeEl) {
      timeEl.textContent = `${remainingTime}s`;
    }

    // 4. Remaining throws (derived from frisbee state)
    const maxThrows = level.maxThrows ?? 5;
    const throwsUsed = window.SkyboundFrisbee.state.throwsUsed ?? 0;
    const remainingThrows = Math.max(0, maxThrows - throwsUsed);
    if (throwsEl) {
      throwsEl.textContent = `${remainingThrows}`;
    }

    // 5. Target progress
    const totalTargets = window.SkyboundTargets.getTargets().length;
    const remainingTargets = window.SkyboundTargets.getRemainingCount();
    const hitTargets = totalTargets - remainingTargets;
    if (targetsEl) {
      targetsEl.textContent = `${hitTargets}/${totalTargets}`;
    }
    if (targetBarEl && totalTargets > 0) {
      targetBarEl.style.width = `${Math.round((hitTargets / totalTargets) * 100)}%`;
    }

    // 6. Wind direction & strength when relevant
    const wx = window.SkyboundFrisbee.state.windX || 0;
    const wy = window.SkyboundFrisbee.state.windY || 0;
    const windMag = Math.hypot(wx, wy);
    if (windEl) {
      const hasWind = windMag > 1;
      windEl.classList.toggle("is-hidden", !hasWind);
      if (hasWind) {
        const deg = (Math.atan2(wy, wx) * 180) / Math.PI;
        if (windArrowEl) windArrowEl.style.transform = `rotate(${deg}deg)`;
        if (windTextEl) windTextEl.textContent = `${Math.round(windMag)} kt`;
      }
    }
  }

  return { init, update };
})();
