/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Fantasy Obstacle Renderer (Pure Canvas Art)
   ========================================================================== */

window.SkyboundObstacleRenderer = (function () {
  "use strict";

  const P = window.SKYBOUND_TOKENS.palette;
  const T = window.SkyboundObstacles.OBSTACLE_TYPES;

  function drawCloudBarrier(ctx, obs) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    const hw = obs.width / 2;
    const hh = obs.height / 2;

    ctx.fillStyle = obs.hitFlash > 0 ? "#fff7d6" : "rgba(255, 255, 255, 0.92)";
    ctx.shadowColor = "rgba(126, 200, 248, 0.45)";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.roundRect(-hw, -hh, obs.width, obs.height, hh);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-hw * 0.45, -hh * 0.4, hh * 0.85, 0, Math.PI * 2);
    ctx.arc(0, -hh * 0.65, hh * 1.05, 0, Math.PI * 2);
    ctx.arc(hw * 0.45, -hh * 0.4, hh * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWindmill(ctx, obs) {
    ctx.save();
    ctx.translate(obs.x, obs.y);

    // Rotating magical blades
    ctx.save();
    ctx.rotate(obs.rotation);
    for (let i = 0; i < obs.bladeCount; i++) {
      ctx.rotate((Math.PI * 2) / obs.bladeCount);
      const grad = ctx.createLinearGradient(0, 0, obs.bladeLength, 0);
      grad.addColorStop(0, P.sunGold);
      grad.addColorStop(1, P.lavenderSoft);
      ctx.fillStyle = obs.hitFlash > 0 ? "#ffffff" : grad;
      ctx.beginPath();
      ctx.roundRect(6, -obs.bladeWidth / 2, obs.bladeLength - 6, obs.bladeWidth, 6);
      ctx.fill();
    }
    ctx.restore();

    // Central hub
    ctx.fillStyle = P.lavenderDeep;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.sunGold;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
  }

  function drawCrystalBarrier(ctx, obs) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    const hw = obs.width / 2;
    const hh = obs.height / 2;

    const grad = ctx.createLinearGradient(-hw, -hh, hw, hh);
    grad.addColorStop(0, obs.hitFlash > 0 ? "#ffffff" : P.lavenderSoft);
    grad.addColorStop(0.5, P.lavenderBloom);
    grad.addColorStop(1, P.lavenderDeep);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -hh - 8);
    ctx.lineTo(hw, -hh * 0.45);
    ctx.lineTo(hw, hh * 0.45);
    ctx.lineTo(0, hh + 8);
    ctx.lineTo(-hw, hh * 0.45);
    ctx.lineTo(-hw, -hh * 0.45);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawPlatform(ctx, obs) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    const hw = obs.width / 2;
    const hh = obs.height / 2;

    // Stone base
    ctx.fillStyle = obs.hitFlash > 0 ? P.sunCream : "#5b4b8a";
    ctx.beginPath();
    ctx.roundRect(-hw, -hh + 6, obs.width, obs.height - 6, 10);
    ctx.fill();

    // Mint-green grass top
    ctx.fillStyle = P.mintMeadow;
    ctx.beginPath();
    ctx.roundRect(-hw - 2, -hh, obs.width + 4, 14, 8);
    ctx.fill();

    ctx.restore();
  }

  function drawBoundaryZone(ctx, obs) {
    ctx.save();
    ctx.translate(obs.x, obs.y);
    const hw = obs.width / 2;
    const hh = obs.height / 2;

    const grad = ctx.createLinearGradient(0, -hh, 0, hh);
    grad.addColorStop(0, "rgba(167, 139, 250, 0.25)");
    grad.addColorStop(1, "rgba(91, 75, 138, 0.55)");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "rgba(196, 181, 253, 0.65)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, obs.width, obs.height, 14);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  return {
    render(ctx, obstacleManager) {
      for (const obs of obstacleManager.getObstacles()) {
        switch (obs.type) {
          case T.WINDMILL:
            drawWindmill(ctx, obs);
            break;
          case T.CRYSTAL:
            drawCrystalBarrier(ctx, obs);
            break;
          case T.PLATFORM:
            drawPlatform(ctx, obs);
            break;
          case T.BOUNDARY:
            drawBoundaryZone(ctx, obs);
            break;
          case T.CLOUD:
          default:
            drawCloudBarrier(ctx, obs);
            break;
        }
      }

      for (const s of obstacleManager.getSparks()) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };
})();
