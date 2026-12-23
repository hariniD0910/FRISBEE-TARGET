/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Visual Environment Renderer (Pure Canvas Art, Separate from Physics)
   ========================================================================== */

window.SkyboundEnvironment = (function () {
  "use strict";

  const T = window.SKYBOUND_TOKENS;
  const P = T.palette;

  // Parallax layer speeds (0 = static, 1 = foreground)
  const CLOUD_LAYERS = [
    { x: 110, y: 95, scale: 0.68, speed: 6, alpha: 0.55 },
    { x: 480, y: 72, scale: 0.55, alpha: 0.45, speed: 4.5 },
    { x: 890, y: 115, scale: 0.78, alpha: 0.6, speed: 7 },
    { x: 260, y: 175, scale: 0.95, alpha: 0.78, speed: 11 },
    { x: 760, y: 155, scale: 1.08, alpha: 0.82, speed: 13 },
    { x: 1140, y: 190, scale: 0.85, alpha: 0.75, speed: 10 }
  ];

  // Sunlit floating petals & atmospheric motes
  const MOTES = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 47) % 1280,
    y: (i * 29) % 720,
    size: 2.2 + (i % 4) * 1.1,
    speedX: 10 + (i % 5) * 3.5,
    speedY: 6 + (i % 3) * 2.5,
    phase: i * 0.65,
    tint: i % 3 === 0 ? P.sunCream : i % 3 === 1 ? P.lavenderSoft : P.mintLight
  }));

  /**
   * 1. Large layered blue sky + 8. Sunlight & atmospheric rays
   */
  function drawSkyAndSunlight(ctx, width, height) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#2f6fd6");
    sky.addColorStop(0.38, P.skyZenith);
    sky.addColorStop(0.72, P.skyMid);
    sky.addColorStop(0.92, P.skyHorizon);
    sky.addColorStop(1, "#e8f4ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Warm sun disc & multi-layered atmospheric halo
    const sunX = width * 0.82;
    const sunY = height * 0.18;

    const outerGlow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 460);
    outerGlow.addColorStop(0, "rgba(255, 250, 224, 0.95)");
    outerGlow.addColorStop(0.14, "rgba(255, 224, 130, 0.55)");
    outerGlow.addColorStop(0.45, "rgba(255, 209, 102, 0.16)");
    outerGlow.addColorStop(1, "rgba(255, 209, 102, 0)");
    ctx.fillStyle = outerGlow;
    ctx.fillRect(0, 0, width, height);

    // Soft diagonal sunbeams
    ctx.save();
    const beamGrad = ctx.createLinearGradient(sunX, sunY, width * 0.25, height);
    beamGrad.addColorStop(0, "rgba(255, 247, 214, 0.22)");
    beamGrad.addColorStop(1, "rgba(255, 247, 214, 0)");
    ctx.fillStyle = beamGrad;

    const beams = [
      [sunX - 40, sunY, width * 0.18, height, width * 0.34, height],
      [sunX + 10, sunY, width * 0.45, height, width * 0.62, height],
      [sunX + 45, sunY, width * 0.72, height, width * 0.88, height]
    ];
    for (const [sx, sy, x1, y1, x2, y2] of beams) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * 2. Soft distant clouds
   */
  function drawCloud(ctx, x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const grad = ctx.createLinearGradient(0, -40, 0, 28);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(1, "rgba(208, 232, 255, 0.85)");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.arc(38, -12, 42, 0, Math.PI * 2);
    ctx.arc(82, -2, 33, 0, Math.PI * 2);
    ctx.arc(108, 9, 22, 0, Math.PI * 2);
    ctx.arc(-28, 10, 23, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * 3. Faraway floating islands (atmospheric perspective)
   */
  function drawDistantIsland(ctx, x, y, width, height, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    const rockGrad = ctx.createLinearGradient(0, 0, 0, height);
    rockGrad.addColorStop(0, "#7c8cc4");
    rockGrad.addColorStop(1, "#55649e");
    ctx.fillStyle = rockGrad;

    ctx.beginPath();
    ctx.moveTo(-width * 0.45, 4);
    ctx.quadraticCurveTo(-width * 0.22, height * 0.65, 0, height);
    ctx.quadraticCurveTo(width * 0.24, height * 0.6, width * 0.45, 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#88d4b8";
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.48, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * 5. Small trees and colorful flowers
   */
  function drawTree(ctx, x, y, scale, canopyColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Trunk
    ctx.fillStyle = "#6c4f6b";
    ctx.beginPath();
    ctx.roundRect(-5, -42, 10, 42, 4);
    ctx.fill();

    // Layered canopy
    ctx.fillStyle = canopyColor;
    ctx.beginPath();
    ctx.arc(0, -52, 24, 0, Math.PI * 2);
    ctx.arc(-16, -42, 17, 0, Math.PI * 2);
    ctx.arc(17, -41, 18, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit top highlight
    ctx.fillStyle = "rgba(255, 247, 214, 0.4)";
    ctx.beginPath();
    ctx.arc(-4, -60, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFlowerCluster(ctx, x, y, colors) {
    ctx.save();
    ctx.translate(x, y);
    colors.forEach((color, idx) => {
      const fx = (idx - 1) * 9;
      const fy = (idx % 2) * -3;
      ctx.fillStyle = "#22a06b";
      ctx.fillRect(fx - 1, fy, 2, 7);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  /**
   * 6. Waterfalls flowing below island edges
   */
  function drawWaterfall(ctx, x, y, width, length, time) {
    ctx.save();
    ctx.translate(x, y);

    const wfGrad = ctx.createLinearGradient(0, 0, 0, length);
    wfGrad.addColorStop(0, "rgba(224, 246, 255, 0.95)");
    wfGrad.addColorStop(0.65, "rgba(126, 200, 248, 0.65)");
    wfGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = wfGrad;
    ctx.beginPath();
    ctx.roundRect(-width / 2, 0, width, length, width / 2);
    ctx.fill();

    // Animated shimmer streaks
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    const streakY = (time * 45) % (length * 0.65);
    ctx.beginPath();
    ctx.roundRect(-width * 0.18, streakY, width * 0.36, 22, 4);
    ctx.fill();

    // Foam lip at top
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    ctx.ellipse(0, 2, width * 0.7, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * 7. Floating stone fragments
   */
  function drawStoneFragment(ctx, x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    const grad = ctx.createLinearGradient(-size, -size, size, size);
    grad.addColorStop(0, "#9b8cc4");
    grad.addColorStop(1, "#4c3e76");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(-size, -size * 0.3);
    ctx.lineTo(0, -size * 0.9);
    ctx.lineTo(size * 0.9, -size * 0.1);
    ctx.lineTo(size * 0.3, size * 0.85);
    ctx.lineTo(-size * 0.6, size * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  /**
   * 4. Detailed green grass-covered floating island
   */
  function drawGardenIsland(ctx, opts, time) {
    const { x, y, width, height, waterfall, trees, flowers } = opts;

    ctx.save();
    ctx.translate(x, y);

    // Underside 3D rocky spire
    const rockGrad = ctx.createLinearGradient(0, 0, 0, height);
    rockGrad.addColorStop(0, "#7c6ca8");
    rockGrad.addColorStop(0.55, "#5b4b8a");
    rockGrad.addColorStop(1, "#372d5e");

    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(-width * 0.47, 4);
    ctx.quadraticCurveTo(-width * 0.3, height * 0.62, -width * 0.03, height);
    ctx.quadraticCurveTo(width * 0.08, height * 0.94, width * 0.28, height * 0.56);
    ctx.quadraticCurveTo(width * 0.43, height * 0.26, width * 0.47, 4);
    ctx.closePath();
    ctx.fill();

    // Sunlit rock facet
    ctx.fillStyle = "rgba(196, 181, 253, 0.24)";
    ctx.beginPath();
    ctx.moveTo(-width * 0.44, 6);
    ctx.quadraticCurveTo(-width * 0.25, height * 0.52, -width * 0.03, height * 0.92);
    ctx.lineTo(-width * 0.06, 10);
    ctx.closePath();
    ctx.fill();

    // Waterfall flowing below island edge
    if (waterfall) {
      drawWaterfall(ctx, waterfall.offsetX, 10, waterfall.width, waterfall.length, time);
    }

    // Lush green grass cap
    const turfGrad = ctx.createLinearGradient(-width * 0.5, -24, width * 0.5, 20);
    turfGrad.addColorStop(0, P.mintLight);
    turfGrad.addColorStop(0.5, P.mintMeadow);
    turfGrad.addColorStop(1, P.mintDeep);

    ctx.fillStyle = turfGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.5, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden sunlight rim
    ctx.strokeStyle = "rgba(255, 247, 214, 0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -2, width * 0.47, 17, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Trees & colorful flowers
    if (trees) {
      trees.forEach((t) => drawTree(ctx, t.x, t.y, t.scale, t.color));
    }
    if (flowers) {
      flowers.forEach((f) => drawFlowerCluster(ctx, f.x, f.y, f.colors));
    }

    ctx.restore();
  }

  /**
   * Optional floating stone bridge for Level 2: Cloud Bridge
   */
  function drawStoneBridge(ctx, time) {
    ctx.save();
    const startX = 365;
    const endX = 895;
    const baseY = 515;
    const segments = 7;

    for (let i = 0; i < segments; i++) {
      const t = i / (segments - 1);
      const x = startX + (endX - startX) * t;
      const arch = Math.sin(t * Math.PI) * -28;
      const bob = Math.sin(time * 1.4 + i * 0.6) * 3;
      const y = baseY + arch + bob;

      ctx.fillStyle = "#6d5d99";
      ctx.beginPath();
      ctx.roundRect(x - 28, y, 56, 20, 8);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.roundRect(x - 24, y + 2, 48, 5, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  return {
    update(dt, width) {
      for (const cloud of CLOUD_LAYERS) {
        cloud.x += cloud.speed * dt;
        if (cloud.x > width + 180) cloud.x = -180;
      }

      for (const mote of MOTES) {
        mote.x += mote.speedX * dt;
        mote.y += mote.speedY * dt + Math.sin(mote.phase) * 0.2;
        mote.phase += dt * 2.1;
        if (mote.x > width + 20) mote.x = -20;
        if (mote.y > 740) mote.y = -20;
      }
    },

    /**
     * Renders the complete 1280x720 floating-garden scene.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} width
     * @param {number} height
     * @param {number} time - Elapsed time in seconds
     * @param {{x?: number, y?: number}} [parallax] - Optional subtle camera offset
     */
    render(ctx, width, height, time, parallax = { x: 0, y: 0 }, levelIndex = 0) {
      const px = parallax.x || 0;
      const py = parallax.y || 0;

      // 1 & 8. Sky & Sunlight
      drawSkyAndSunlight(ctx, width, height);

      // 3. Faraway Floating Islands (slowest parallax)
      drawDistantIsland(ctx, 180 - px * 0.08, 250 + Math.sin(time * 0.6) * 4 - py * 0.05, 145, 82, 0.55);
      drawDistantIsland(ctx, 640 - px * 0.06, 210 + Math.sin(time * 0.5 + 1.1) * 3 - py * 0.04, 115, 68, 0.45);
      drawDistantIsland(ctx, 1090 - px * 0.09, 235 + Math.sin(time * 0.7 + 2.2) * 5 - py * 0.06, 175, 96, 0.6);

      // 2. Soft Distant Clouds
      for (const cloud of CLOUD_LAYERS) {
        drawCloud(ctx, cloud.x - px * 0.12, cloud.y - py * 0.08, cloud.scale, cloud.alpha);
      }

      // 7. Floating Stone Fragments
      drawStoneFragment(ctx, 110 - px * 0.2, 430 + Math.sin(time * 1.3) * 8, 13, time * 0.25);
      drawStoneFragment(ctx, 435 - px * 0.2, 575 + Math.sin(time * 1.1 + 1.4) * 7, 10, -time * 0.2);
      drawStoneFragment(ctx, 845 - px * 0.2, 540 + Math.sin(time * 1.2 + 2.6) * 9, 14, time * 0.18);
      drawStoneFragment(ctx, 1190 - px * 0.2, 410 + Math.sin(time * 1.4 + 0.7) * 6, 11, -time * 0.22);

      // Level 2: Floating Stone Bridge
      if (levelIndex === 1) {
        drawStoneBridge(ctx, time);
      }

      // Level 3: Crystal Falls ambient crystal spires
      if (levelIndex === 2) {
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = "#c4b5fd";
        ctx.beginPath();
        ctx.moveTo(130, 515);
        ctx.lineTo(148, 445);
        ctx.lineTo(166, 515);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#67e8f9";
        ctx.beginPath();
        ctx.moveTo(1110, 490);
        ctx.lineTo(1126, 425);
        ctx.lineTo(1142, 490);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Level 5: Celestial Crown golden championship aura
      if (levelIndex === 4) {
        ctx.save();
        const crownGlow = ctx.createRadialGradient(640, 180, 20, 640, 180, 420);
        crownGlow.addColorStop(0, "rgba(255, 215, 102, 0.36)");
        crownGlow.addColorStop(0.6, "rgba(255, 209, 102, 0.12)");
        crownGlow.addColorStop(1, "rgba(255, 209, 102, 0)");
        ctx.fillStyle = crownGlow;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Level 4: Rainbow Canopy rainbow bridge
      if (levelIndex === 3) {
        const colors = ["#f472b6", "#ffd166", "#5eead4", "#7ec8f8", "#c4b5fd"];
        ctx.save();
        ctx.globalAlpha = 0.45;
        colors.forEach((col, i) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(640, 560, 290 - i * 8, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        });
        ctx.restore();
      }

      // Level 5: Celestial Crown golden championship aura
      if (levelIndex === 4) {
        ctx.save();
        const crownGlow = ctx.createRadialGradient(640, 180, 20, 640, 180, 420);
        crownGlow.addColorStop(0, "rgba(255, 215, 102, 0.36)");
        crownGlow.addColorStop(0.6, "rgba(255, 209, 102, 0.12)");
        crownGlow.addColorStop(1, "rgba(255, 209, 102, 0)");
        ctx.fillStyle = crownGlow;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // 4, 5 & 6. Detailed Grass-Covered Islands with Trees, Flowers & Waterfalls
      drawGardenIsland(
        ctx,
        {
          x: 245 - px * 0.25,
          y: 525 + Math.sin(time * 0.95) * 6 - py * 0.15,
          width: 320,
          height: 165,
          waterfall: { offsetX: 52, width: 18, length: 155 },
          trees: [
            { x: -72, y: -8, scale: 0.95, color: P.lavenderBloom },
            { x: -25, y: -12, scale: 0.72, color: "#4ade80" }
          ],
          flowers: [
            { x: 18, y: -4, colors: ["#ffd166", "#f472b6", "#c4b5fd"] },
            { x: -105, y: -2, colors: ["#fff7d6", "#a78bfa", "#5eead4"] }
          ]
        },
        time
      );

      drawGardenIsland(
        ctx,
        {
          x: 1020 - px * 0.28,
          y: 500 + Math.sin(time * 0.85 + 1.8) * 7 - py * 0.16,
          width: 350,
          height: 180,
          waterfall: { offsetX: -68, width: 20, length: 170 },
          trees: [
            { x: 64, y: -10, scale: 1.05, color: "#34d399" },
            { x: 18, y: -12, scale: 0.78, color: P.lavenderSoft }
          ],
          flowers: [
            { x: -28, y: -3, colors: ["#f472b6", "#ffd166", "#ffffff"] },
            { x: 102, y: -2, colors: ["#c4b5fd", "#ffd166", "#5eead4"] }
          ]
        },
        time
      );

      // 8. Atmospheric Sunlit Petals & Motes
      for (const mote of MOTES) {
        ctx.save();
        ctx.translate(mote.x, mote.y);
        ctx.rotate(mote.phase);
        ctx.fillStyle = mote.tint;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(0, 0, mote.size, mote.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Level 5: Celestial Crown golden championship aura
      if (levelIndex === 4) {
        ctx.save();
        const crownGlow = ctx.createRadialGradient(640, 180, 20, 640, 180, 420);
        crownGlow.addColorStop(0, "rgba(255, 215, 102, 0.36)");
        crownGlow.addColorStop(0.6, "rgba(255, 209, 102, 0.12)");
        crownGlow.addColorStop(1, "rgba(255, 209, 102, 0)");
        ctx.fillStyle = crownGlow;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }
  };
})();
