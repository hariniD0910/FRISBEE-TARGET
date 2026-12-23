/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Target Ring, Activation Shockwave, Hit Particles & Score Popup Renderer
   ========================================================================== */

window.SkyboundTargetRenderer = (function () {
  "use strict";

  const P = window.SKYBOUND_TOKENS.palette;

  function drawTarget(ctx, t) {
    ctx.save();
    ctx.translate(t.x, t.y);

    if (t.isHit) {
      // 6. Target activation expanding shockwave
      const progress = t.activationTime;
      const ringRadius = t.radius * (1 + progress * 1.4);
      const alpha = Math.max(0, 1 - progress);

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 4 * (1 - progress * 0.6);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
      return;
    }

    const pulse = 1 + Math.sin(t.pulsePhase) * 0.06;

    // Glowing cyan center aura
    const centerGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, t.radius * 0.9 * pulse);
    centerGlow.addColorStop(0, "rgba(224, 255, 255, 0.95)");
    centerGlow.addColorStop(0.45, "rgba(34, 211, 238, 0.72)");
    centerGlow.addColorStop(1, "rgba(34, 211, 238, 0)");
    ctx.fillStyle = centerGlow;
    ctx.beginPath();
    ctx.arc(0, 0, t.radius * 0.95 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Outer golden ring
    ctx.shadowColor = "rgba(255, 209, 102, 0.65)";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = P.sunGold;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright rim highlight
    ctx.shadowBlur = 0;
    ctx.strokeStyle = P.sunCream;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, t.radius - 3, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPopups(ctx, popups) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "800 20px 'Trebuchet MS', sans-serif";

    for (const pop of popups) {
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.fillStyle = P.sunCream;
      ctx.strokeStyle = "#1e294b";
      ctx.lineWidth = 3;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillText(pop.text, pop.x, pop.y);
    }

    ctx.restore();
  }

  return {
    render(ctx, targetManager) {
      for (const t of targetManager.getTargets()) {
        drawTarget(ctx, t);
      }
      drawParticles(ctx, targetManager.getParticles());
      drawPopups(ctx, targetManager.getPopups());
    }
  };
})();
