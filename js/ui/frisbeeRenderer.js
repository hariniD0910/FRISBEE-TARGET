/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Frisbee & Aiming Guide Renderer (Pure Canvas Drawing)
   ========================================================================== */

window.SkyboundFrisbeeRenderer = (function () {
  "use strict";

  const P = window.SKYBOUND_TOKENS.palette;
  const trail = [];
  const MAX_TRAIL = 12;

  function renderTrail(ctx, frisbee) {
    const s = frisbee.state;
    if (s.isFlying) {
      trail.push({ x: s.x, y: s.y });
      if (trail.length > MAX_TRAIL) trail.shift();
    } else if (trail.length > 0) {
      trail.length = 0;
    }

    for (let i = 0; i < trail.length; i++) {
      const pt = trail[i];
      const ratio = (i + 1) / trail.length;
      ctx.save();
      ctx.globalAlpha = ratio * 0.42;
      ctx.fillStyle = i % 2 === 0 ? "#67e8f9" : P.sunGold;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, s.radius * 0.45 * ratio, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderAimGuide(ctx, frisbee) {
    const s = frisbee.state;
    if (!s.isAiming || s.aimPower < 0.05) return;

    // 8. Dotted predicted trajectory
    const points = frisbee.getTrajectoryPoints(16, 0.055);
    points.forEach((pt, idx) => {
      const alpha = Math.max(0.15, 0.9 - idx * 0.05);
      const radius = Math.max(2.5, 5.5 - idx * 0.2);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = idx % 2 === 0 ? P.sunGold : "#22d3ee";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 7. Clear aiming arrow
    const arrowLength = 48 + s.aimPower * 95;
    const endX = s.anchorX + Math.cos(s.aimAngle) * arrowLength;
    const endY = s.anchorY + Math.sin(s.aimAngle) * arrowLength;

    ctx.save();
    ctx.strokeStyle = P.sunGold;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(255, 209, 102, 0.7)";
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(s.anchorX, s.anchorY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Arrowhead
    const headLen = 14;
    ctx.fillStyle = P.sunCream;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - headLen * Math.cos(s.aimAngle - Math.PI / 6),
      endY - headLen * Math.sin(s.aimAngle - Math.PI / 6)
    );
    ctx.lineTo(
      endX - headLen * Math.cos(s.aimAngle + Math.PI / 6),
      endY - headLen * Math.sin(s.aimAngle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderFrisbee(ctx, frisbee) {
    const s = frisbee.state;

    ctx.save();
    ctx.translate(s.x, s.y);

    // Subtle ground/air shadow
    ctx.fillStyle = "rgba(27, 43, 82, 0.24)";
    ctx.beginPath();
    ctx.ellipse(0, s.radius * 0.85, s.radius * 0.85, s.radius * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(s.rotation);

    // 1. Cyan outer rim
    const rimGrad = ctx.createRadialGradient(-6, -6, 4, 0, 0, s.radius);
    rimGrad.addColorStop(0, "#67e8f9");
    rimGrad.addColorStop(0.65, "#06b6d4");
    rimGrad.addColorStop(1, "#0e7490");

    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
    ctx.fill();

    // Golden inner ring
    ctx.strokeStyle = P.sunGold;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, s.radius * 0.64, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating golden spokes for clear spin feedback
    ctx.strokeStyle = "rgba(255, 247, 214, 0.75)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 5, Math.sin(angle) * 5);
      ctx.lineTo(Math.cos(angle) * (s.radius * 0.56), Math.sin(angle) * (s.radius * 0.56));
      ctx.stroke();
    }

    // Center golden medallion
    ctx.fillStyle = P.sunGold;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Subtle glossy highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    ctx.beginPath();
    ctx.ellipse(-s.radius * 0.28, -s.radius * 0.32, s.radius * 0.35, s.radius * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  return {
    render(ctx, frisbee) {
      renderAimGuide(ctx, frisbee);
      renderTrail(ctx, frisbee);
      renderFrisbee(ctx, frisbee);
    }
  };
})();
