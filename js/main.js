/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Main Entry Point: Canvas Setup, Resize Handling, Loading Screen & Loop
   ========================================================================== */

(function () {
  "use strict";

  const LOGICAL_WIDTH = 1280;
  const LOGICAL_HEIGHT = 720;

  // DOM elements
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const loadingScreen = document.getElementById("loading-screen");
  const loadingBarFill = document.getElementById("loading-bar-fill");
  const loadingStatus = document.getElementById("loading-status");

  // Design system preview controls
  const showcase = document.getElementById("design-showcase");
  const toggleShowcaseBtn = document.getElementById("toggle-showcase-btn");
  const previewModal = document.getElementById("preview-modal");
  const openModalBtn = document.getElementById("open-modal-btn");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const confirmModalBtn = document.getElementById("confirm-modal-btn");
  const cancelModalBtn = document.getElementById("cancel-modal-btn");

  let lastTimestamp = 0;
  let elapsedTime = 0;
  let isRunning = false;

  /**
   * Scales the 1280x720 canvas uniformly to fit the browser window
   * without stretching or distorting aspect ratio.
   */
  function resizeCanvas() {
    const scaleX = window.innerWidth / LOGICAL_WIDTH;
    const scaleY = window.innerHeight / LOGICAL_HEIGHT;
    const scale = Math.min(scaleX, scaleY);

    canvas.style.width = `${Math.floor(LOGICAL_WIDTH * scale)}px`;
    canvas.style.height = `${Math.floor(LOGICAL_HEIGHT * scale)}px`;
  }

  function setLoadingProgress(percent, message) {
    loadingBarFill.style.width = `${percent}%`;
    loadingStatus.textContent = message;
  }

  function runBootSequence() {
    const steps = [
      { progress: 35, text: "Loading design tokens...", delay: 140 },
      { progress: 75, text: "Painting floating gardens...", delay: 280 },
      { progress: 100, text: "Ready!", delay: 430 }
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setLoadingProgress(step.progress, step.text);
      }, step.delay);
    });

    setTimeout(() => {
      loadingScreen.classList.add("is-hidden");
      window.SkyboundState.goToMainMenu();
      startGameLoop();
    }, 680);
  }

  function bindShowcaseControls() {
    if (toggleShowcaseBtn && showcase) {
      toggleShowcaseBtn.addEventListener("click", () => {
        const collapsed = showcase.classList.toggle("is-collapsed");
        toggleShowcaseBtn.textContent = collapsed ? "Show UI" : "Hide UI";
        if (collapsed) {
          window.SkyboundState.startLevel(0);
        } else {
          window.SkyboundState.goToMainMenu();
        }
      });
    }

    const closeModal = () => previewModal && previewModal.classList.remove("is-open");
    const openModal = () => previewModal && previewModal.classList.add("is-open");

    if (openModalBtn) openModalBtn.addEventListener("click", openModal);
    if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
    if (confirmModalBtn) confirmModalBtn.addEventListener("click", closeModal);
    if (cancelModalBtn) cancelModalBtn.addEventListener("click", closeModal);

    if (previewModal) {
      previewModal.addEventListener("click", (event) => {
        if (event.target === previewModal) closeModal();
      });
    }
  }

  function update(dt) {
    const currentState = window.SkyboundState.getState();

    // Pausing freezes gameplay timers and moving objects
    if (currentState !== window.GAME_STATES.PAUSED) {
      elapsedTime += dt;
      window.SkyboundEnvironment.update(dt, LOGICAL_WIDTH);
    }

    window.SkyboundState.update(dt);
    window.SkyboundHUD.update(dt);
    window.SkyboundTutorial.update(dt);
  }

  function render() {
    const levelIndex = window.SkyboundState.getSnapshot().currentLevelIndex;
    const f = window.SkyboundFrisbee.state;
    const parallax = {
      x: (f.x - LOGICAL_WIDTH / 2) * 0.06,
      y: (f.y - LOGICAL_HEIGHT / 2) * 0.04
    };
    window.SkyboundEnvironment.render(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT, elapsedTime, parallax, levelIndex);
    window.SkyboundState.render(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  }

  function gameLoop(timestamp) {
    if (!isRunning) return;

    if (lastTimestamp === 0) {
      lastTimestamp = timestamp;
    }

    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function startGameLoop() {
    if (isRunning) return;
    isRunning = true;
    lastTimestamp = 0;
    requestAnimationFrame(gameLoop);
  }

  function init() {
    canvas.width = LOGICAL_WIDTH;
    canvas.height = LOGICAL_HEIGHT;

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    window.SkyboundState.registerState(window.GAME_STATES.PLAYING, {
      onEnter: (store) => {
        window.SkyboundLevelLoader.loadLevel(store.currentLevelIndex);
      },
      update: (dt) => {
        const idx = window.SkyboundState.getSnapshot().currentLevelIndex;
        if (idx === 3 || idx === 4) {
          const speed = idx === 4 ? 0.75 : 0.55;
          const strength = idx === 4 ? 45 : 38;
          window.SkyboundFrisbee.state.windX = Math.cos(elapsedTime * speed) * strength;
          window.SkyboundFrisbee.state.windY = Math.sin(elapsedTime * speed) * 18;
        }
        window.SkyboundFrisbee.update(dt, LOGICAL_WIDTH, LOGICAL_HEIGHT);
        window.SkyboundObstacles.update(dt, window.SkyboundFrisbee);
        window.SkyboundTargets.update(dt, window.SkyboundFrisbee);
      },
      render: (context) => {
        window.SkyboundObstacleRenderer.render(context, window.SkyboundObstacles);
        window.SkyboundTargetRenderer.render(context, window.SkyboundTargets);
        window.SkyboundFrisbeeRenderer.render(context, window.SkyboundFrisbee);
      }
    });

    window.SkyboundAimControls.attach(canvas);
    window.SkyboundHUD.init();
    window.SkyboundTutorial.init();
    window.SkyboundLevelOverlay.init();
    window.SkyboundNavigation.init();
    bindShowcaseControls();
    runBootSequence();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
