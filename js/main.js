/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Main Entry Point: Canvas Setup, Resize Handling, Loading Screen & Loop
   ========================================================================== */

(function () {
  "use strict";

  // Logical game resolution (16:9 widescreen)
  const LOGICAL_WIDTH = 1280;
  const LOGICAL_HEIGHT = 720;

  // DOM elements
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const loadingScreen = document.getElementById("loading-screen");
  const loadingBarFill = document.getElementById("loading-bar-fill");
  const loadingStatus = document.getElementById("loading-status");

  // Timing state for requestAnimationFrame loop
  let lastTimestamp = 0;
  let elapsedTime = 0;
  let isRunning = false;

  /**
   * Keeps the canvas at its exact 1280x720 logical resolution while scaling
   * its CSS display size to fit the browser window without stretching.
   */
  function resizeCanvas() {
    const scaleX = window.innerWidth / LOGICAL_WIDTH;
    const scaleY = window.innerHeight / LOGICAL_HEIGHT;
    const scale = Math.min(scaleX, scaleY);

    canvas.style.width = `${Math.floor(LOGICAL_WIDTH * scale)}px`;
    canvas.style.height = `${Math.floor(LOGICAL_HEIGHT * scale)}px`;
  }

  /**
   * Updates the loading screen progress bar and status message.
   * @param {number} percent - Progress from 0 to 100
   * @param {string} message - Status text shown below the bar
   */
  function setLoadingProgress(percent, message) {
    loadingBarFill.style.width = `${percent}%`;
    loadingStatus.textContent = message;
  }

  /**
   * Simulates initial boot steps (ready to be replaced with real asset
   * preloading in future phases), then fades out the loading screen.
   */
  function runBootSequence() {
    const steps = [
      { progress: 30, text: "Preparing 1280×720 canvas...", delay: 150 },
      { progress: 70, text: "Configuring game loop...", delay: 300 },
      { progress: 100, text: "Ready!", delay: 450 }
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setLoadingProgress(step.progress, step.text);
      }, step.delay);
    });

    setTimeout(() => {
      loadingScreen.classList.add("is-hidden");
      startGameLoop();
    }, 700);
  }

  /**
   * Updates non-gameplay ambient state each frame.
   * @param {number} dt - Delta time in seconds
   */
  function update(dt) {
    elapsedTime += dt;
  }

  /**
   * Renders a clean placeholder backdrop to verify the 1280x720 canvas
   * and animation loop are working smoothly.
   */
  function render() {
    // Sky gradient backdrop
    const skyGradient = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    skyGradient.addColorStop(0, "#152b4d");
    skyGradient.addColorStop(0.65, "#1f4068");
    skyGradient.addColorStop(1, "#0f1e36");
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle animated floating-island horizon glow
    const floatOffset = Math.sin(elapsedTime * 1.4) * 8;

    ctx.save();
    ctx.fillStyle = "rgba(78, 225, 193, 0.08)";
    ctx.beginPath();
    ctx.ellipse(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT * 0.62 + floatOffset, 340, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Title & status text
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f8ff";
    ctx.font = "800 52px 'Segoe UI', sans-serif";
    ctx.fillText("SKYBOUND", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 22);

    ctx.fillStyle = "#ffd479";
    ctx.font = "600 20px 'Segoe UI', sans-serif";
    ctx.fillText("THE FLOATING GARDENS", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 16);

    ctx.fillStyle = "rgba(158, 180, 214, 0.85)";
    ctx.font = "15px 'Segoe UI', sans-serif";
    ctx.fillText(
      `Canvas Ready (${LOGICAL_WIDTH}×${LOGICAL_HEIGHT}) — Game Loop Active`,
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT / 2 + 64
    );
  }

  /**
   * Main requestAnimationFrame loop.
   * @param {number} timestamp - High-resolution frame timestamp in ms
   */
  function gameLoop(timestamp) {
    if (!isRunning) return;

    if (lastTimestamp === 0) {
      lastTimestamp = timestamp;
    }

    // Clamp delta time to avoid huge jumps when switching browser tabs
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  /**
   * Starts the requestAnimationFrame loop.
   */
  function startGameLoop() {
    if (isRunning) return;
    isRunning = true;
    lastTimestamp = 0;
    requestAnimationFrame(gameLoop);
  }

  /**
   * Entry point when the DOM is ready.
   */
  function init() {
    canvas.width = LOGICAL_WIDTH;
    canvas.height = LOGICAL_HEIGHT;

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    runBootSequence();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
