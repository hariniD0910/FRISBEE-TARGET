/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Original 2D Fantasy Floating-Garden Canvas Illustration
   ========================================================================== */

window.SkyboundBackdrop = (function () {
  "use strict";

  const T = window.SKYBOUND_TOKENS;
  const P = T.palette;

  // Ambient clouds & sunlit petals initialized once
  const clouds = [
    { x: 140, y: 120, scale: 1.0, speed: 9 },
    { x: 540, y: 85, scale: 0.72, speed: 6 },
    { x: 960, y: 145, scale: 1.15, speed: 11 },
    { x: 1210, y: 210, scale: 0.65, speed: 7 }
  ];

  const petals = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 59) % 1280,
    y: (i * 41) % 720,
    size: 3 + (i % 4) * 1.4,
    speedX: 12 + (i % 5) * 4,
    speedY: 8 + (i % 3) * 3,
    phase: i * 0.7,
    tint: i % 3 === 0 ? P.lavenderSoft : i % 3 === 1 ? P.sunCream : P.mintLight
  }));

  /**
   * Draws a soft, rounded 3D-shaded cumulus cloud.
   */
  function drawCloud(ctx, x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const grad = ctx.createLinearGradient(0, -35, 0, 30);
    grad.addColorStop(0, P.cloudWhite);
    grad.addColorStop(1, "rgba(214, 236, 255, 0.85)");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.arc(36, -10, 42, 0, Math.PI * 2);
    ctx.arc(78, -2, 32, 0, Math.PI * 2);
    ctx.arc(104, 8, 22, 0, Math.PI * 2);
    ctx.arc(-28, 10, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draws a stylized 3D-inspired floating garden island with layered rock,
   * lush mint-green turf, golden rim light, and optional waterfall.
   */
  function drawFloatingIsland(ctx, opts) {
    const { x, y, width, height, hasWaterfall, hasTree, opacity } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = opacity ?? 1;

    // 1. Underside rocky spire (lavender-indigo 3D depth)
    const rockGrad = ctx.createLinearGradient(0, 0, 0, height);
    rockGrad.addColorStop(0, "#7a6ba8");
    rockGrad.addColorStop(0.55, "#5b4b8a");
    rockGrad.addColorStop(1, "#392f63");

    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(-width * 0.46, 6);
    ctx.quadraticCurveTo(-width * 0.28, height * 0.65, -width * 0.04, height);
    ctx.quadraticCurveTo(width * 0.06, height * 0.96, width * 0.26, height * 0.58);
    ctx.quadraticCurveTo(width * 0.42, height * 0.28, width * 0.46, 6);
    ctx.closePath();
    ctx.fill();

    // Faceted highlight on sunlit left side of rock
    ctx.fillStyle = "rgba(196, 181, 253, 0.22)";
    ctx.beginPath();
    ctx.moveTo(-width * 0.44, 8);
    ctx.quadraticCurveTo(-width * 0.24, height * 0.55, -width * 0.04, height * 0.94);
    ctx.lineTo(-width * 0.06, 12);
    ctx.closePath();
    ctx.fill();

    // 2. Cascading waterfall ribbon
    if (hasWaterfall) {
      const wfGrad = ctx.createLinearGradient(0, 10, 0, height * 1.15);
      wfGrad.addColorStop(0, "rgba(204, 238, 255, 0.9)");
      wfGrad.addColorStop(0.7, "rgba(126, 200, 248, 0.55)");
      wfGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = wfGrad;
      ctx.beginPath();
      ctx.roundRect(width * 0.1, 8, 16, height * 1.05, 8);
      ctx.fill();
    }

    // 3. Lush mint-green garden turf cap
    const turfGrad = ctx.createLinearGradient(-width * 0.5, -24, width * 0.5, 18);
    turfGrad.addColorStop(0, P.mintLight);
    turfGrad.addColorStop(0.55, P.mintMeadow);
    turfGrad.addColorStop(1, P.mintDeep);

    ctx.fillStyle = turfGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.5, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden sunlight rim on top edge
    ctx.strokeStyle = "rgba(255, 247, 214, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -2, width * 0.47, 17, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // 4. Optional fantasy blossom tree
    if (hasTree) {
      // Trunk
      ctx.fillStyle = "#5c436b";
      ctx.beginPath();
      ctx.roundRect(-width * 0.18, -48, 10, 42, 5);
      ctx.fill();

      // Layered lavender & mint canopy
      ctx.fillStyle = P.lavenderBloom;
      ctx.beginPath();
      ctx.arc(-width * 0.18 + 5, -56, 26, 0, Math.PI * 2);
      ctx.arc(-width * 0.18 - 14, -46, 18, 0, Math.PI * 2);
      ctx.arc(-width * 0.18 + 22, -45, 19, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 247, 214, 0.45)";
      ctx.beginPath();
      ctx.arc(-width * 0.18 - 2, -64, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  return {
    update(dt, width) {
      for (const cloud of clouds) {
        cloud.x += cloud.speed * dt;
        if (cloud.x > width + 160) {
          cloud.x = -180;
        }
      }

      for (const petal of petals) {
        petal.x += petal.speedX * dt;
        petal.y += petal.speedY * dt + Math.sin(petal.phase) * 0.25;
        petal.phase += dt * 2.2;
        if (petal.x > width + 20) petal.x = -20;
        if (petal.y > 740) petal.y = -20;
      }
    },

    render(ctx, width, height, time) {
      // 1. Dreamy Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, P.skyZenith);
      sky.addColorStop(0.5, P.skyMid);
      sky.addColorStop(0.86, P.skyHorizon);
      sky.addColorStop(1, P.lavenderMist);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 2. Golden Sunlight Halo & Rays
      const sunX = width * 0.78;
      const sunY = height * 0.22;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 380);
      sunGlow.addColorStop(0, "rgba(255, 247, 214, 0.92)");
      sunGlow.addColorStop(0.22, "rgba(255, 209, 102, 0.42)");
      sunGlow.addColorStop(0.6, "rgba(255, 209, 102, 0.1)");
      sunGlow.addColorStop(1, "rgba(255, 209, 102, 0)");
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, height);

      // 3. Distant Floating Islands (atmospheric perspective)
      drawFloatingIsland(ctx, {
        x: 210,
        y: 290 + Math.sin(time * 0.8) * 5,
        width: 170,
        height: 95,
        hasWaterfall: false,
        hasTree: true,
        opacity: 0.65
      });

      drawFloatingIsland(ctx, {
        x: 1080,
        y: 250 + Math.sin(time * 0.7 + 1.4) * 6,
        width: 210,
        height: 115,
        hasWaterfall: true,
        hasTree: false,
        opacity: 0.72
      });

      // 4. Drifting Cumulus Clouds
      for (const cloud of clouds) {
        drawCloud(ctx, cloud.x, cloud.y, cloud.scale, 0.82);
      }

      // 5. Hero Mid-ground Floating Garden Islands
      drawFloatingIsland(ctx, {
        x: 250,
        y: 530 + Math.sin(time * 1.1) * 7,
        width: 320,
        height: 170,
        hasWaterfall: true,
        hasTree: true,
        opacity: 0.96
      });

      drawFloatingIsland(ctx, {
        x: 1010,
        y: 510 + Math.sin(time * 0.95 + 2.1) * 8,
        width: 360,
        height: 185,
        hasWaterfall: false,
        hasTree: true,
        opacity: 0.98
      });

      // 6. Floating Sunlit Garden Petals & Motes
      for (const petal of petals) {
        ctx.save();
        ctx.translate(petal.x, petal.y);
        ctx.rotate(petal.phase);
        ctx.fillStyle = petal.tint;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };
})();
