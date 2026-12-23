/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Level 1: Sunrise Garden — Progressive Interactive Tutorial
   ========================================================================== */

window.SkyboundTutorial = (function () {
  "use strict";

  const STEPS = [
    {
      title: "Step 1 · Click & Drag",
      text: "Click (or touch) and drag back on the frisbee to start aiming.",
      success: "✓ Great! You're aiming!"
    },
    {
      title: "Step 2 · Angle & Power",
      text: "Pull back farther for more power, and move up/down to set your angle.",
      success: "✓ Nice angle and power!"
    },
    {
      title: "Step 3 · Trajectory & Throw",
      text: "Line up the dotted arc with the golden ring, then release to throw!",
      success: "✓ Clean throw!"
    },
    {
      title: "Step 4 · Score & Unlock",
      text: "Hit all floating target rings to score points and unlock Level 2!",
      success: "★ Sunrise Garden Complete! Level 2 Unlocked!"
    }
  ];

  let currentStep = 0;
  let feedbackTimer = 0;
  let showingSuccess = false;
  let bannerEl, titleEl, textEl, dotsEl;

  function init() {
    bannerEl = document.getElementById("tutorial-banner");
    titleEl = document.getElementById("tutorial-title");
    textEl = document.getElementById("tutorial-text");
    dotsEl = document.getElementById("tutorial-dots");

    window.SkyboundState.subscribe((newState, _prev, snap) => {
      const isLevel1Playing =
        newState === window.GAME_STATES.PLAYING && snap.currentLevelIndex === 0;
      if (bannerEl) {
        bannerEl.classList.toggle("is-visible", isLevel1Playing);
      }
      if (isLevel1Playing) {
        reset();
      }
    });
  }

  function reset() {
    currentStep = 0;
    feedbackTimer = 0;
    showingSuccess = false;
    renderBanner();
  }

  function advanceStep() {
    showingSuccess = true;
    feedbackTimer = 1.25;
    renderBanner();
  }

  function renderBanner() {
    if (!bannerEl || !titleEl || !textEl) return;
    const step = STEPS[Math.min(currentStep, STEPS.length - 1)];

    if (showingSuccess) {
      bannerEl.classList.add("is-success");
      titleEl.textContent = "Objective Complete";
      textEl.textContent = step.success;
    } else {
      bannerEl.classList.remove("is-success");
      titleEl.textContent = step.title;
      textEl.textContent = step.text;
    }

    if (dotsEl) {
      dotsEl.innerHTML = STEPS.map((_, idx) => {
        const cls =
          idx < currentStep
            ? "sb-step-dot is-complete"
            : idx === currentStep
            ? "sb-step-dot is-active"
            : "sb-step-dot";
        return `<span class="${cls}"></span>`;
      }).join("");
    }
  }

  function update(dt) {
    const snap = window.SkyboundState.getSnapshot();
    if (snap.currentState !== window.GAME_STATES.PLAYING) return;

    const level = window.SkyboundLevels[snap.currentLevelIndex];
    const f = window.SkyboundFrisbee.state;

    // Check level completion (all targets hit)
    if (window.SkyboundTargets.getRemainingCount() === 0) {
      window.SkyboundState.completeLevel(window.SkyboundTargets.getScore());
      return;
    }

    // Check out of time or out of throws (only after frisbee stops flying)
    if (snap.levelTimer >= level.timeLimit) {
      window.SkyboundState.triggerGameOver("Time's up!");
      return;
    }
    if (!f.isFlying && f.throwsUsed >= level.maxThrows) {
      window.SkyboundState.triggerGameOver("Out of throws!");
      return;
    }

    // Tutorial progression only on Level 1
    if (snap.currentLevelIndex !== 0) return;

    if (showingSuccess) {
      feedbackTimer -= dt;
      if (feedbackTimer <= 0) {
        showingSuccess = false;
        currentStep = Math.min(currentStep + 1, STEPS.length - 1);
        renderBanner();
      }
      return;
    }

    if (currentStep === 0 && f.isAiming) {
      advanceStep();
    } else if (currentStep === 1 && f.isAiming && f.aimPower >= 0.45) {
      advanceStep();
    } else if (currentStep === 2 && f.isFlying) {
      advanceStep();
    }
  }

  return { init, reset, update };
})();
