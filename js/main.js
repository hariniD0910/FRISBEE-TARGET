/* ==========================================================================
   FRISBEE TARGET: THE ART OF FLIGHT — Main Entry Point (Phase 1 Stub)
   ========================================================================== */

(function () {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  function renderPlaceholder() {
    if (!ctx) return;

    const { width, height } = canvas;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#131c38");
    gradient.addColorStop(1, "#090d1a");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle title preview
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f7ff";
    ctx.font = "bold 42px 'Segoe UI', sans-serif";
    ctx.fillText(GAME_CONFIG.title.toUpperCase(), width / 2, height / 2 - 16);

    ctx.fillStyle = "#00e5ff";
    ctx.font = "18px 'Segoe UI', sans-serif";
    ctx.fillText(
      `Project Initialized — ${GAME_CONFIG.levels.length} Levels Configured`,
      width / 2,
      height / 2 + 28
    );
  }

  window.addEventListener("DOMContentLoaded", () => {
    renderPlaceholder();
    console.info(`${GAME_CONFIG.title} initialized (Phase 1).`);
  });
})();
