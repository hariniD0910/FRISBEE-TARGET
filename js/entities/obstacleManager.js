/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Obstacle System (Separate from Target Collision)
   ========================================================================== */

window.SkyboundObstacles = (function () {
  "use strict";

  const OBSTACLE_TYPES = Object.freeze({
    CLOUD: "cloud",
    WINDMILL: "windmill",
    CRYSTAL: "crystal",
    PLATFORM: "platform",
    BOUNDARY: "boundary"
  });

  let obstacles = [];
  let hitSparks = [];
  let elapsed = 0;

  function createObstacle(cfg, index) {
    return {
      id: cfg.id ?? `obs-${index}`,
      type: cfg.type || OBSTACLE_TYPES.CLOUD,
      baseX: cfg.x,
      baseY: cfg.y,
      x: cfg.x,
      y: cfg.y,
      width: cfg.width ?? 110,
      height: cfg.height ?? 36,
      radius: cfg.radius ?? 45,
      bladeCount: cfg.bladeCount ?? 4,
      bladeLength: cfg.bladeLength ?? 68,
      bladeWidth: cfg.bladeWidth ?? 12,
      rotation: cfg.rotation ?? 0,
      rotationSpeed: cfg.rotationSpeed ?? 1.4,
      moveAxis: cfg.moveAxis ?? "none", // "none" | "x" | "y"
      amplitude: cfg.amplitude ?? 0,
      speed: cfg.speed ?? 1.2,
      phase: cfg.phase ?? index * 0.8,
      restitution: cfg.restitution ?? 0.72,
      isHazard: cfg.type === OBSTACLE_TYPES.BOUNDARY,
      hitFlash: 0
    };
  }

  function loadObstacles(configs = []) {
    obstacles = configs.map((cfg, i) => createObstacle(cfg, i));
    hitSparks = [];
    elapsed = 0;
  }

  function spawnSparks(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const speed = 70 + Math.random() * 130;
      hitSparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2.5 + Math.random() * 2.5,
        life: 0.45,
        maxLife: 0.45,
        color
      });
    }
  }

  function updateObstacleMotion(obs, dt) {
    if (obs.moveAxis === "x" && obs.amplitude > 0) {
      obs.x = obs.baseX + Math.sin(elapsed * obs.speed + obs.phase) * obs.amplitude;
    } else if (obs.moveAxis === "y" && obs.amplitude > 0) {
      obs.y = obs.baseY + Math.sin(elapsed * obs.speed + obs.phase) * obs.amplitude;
    }

    if (obs.type === OBSTACLE_TYPES.WINDMILL) {
      obs.rotation = (obs.rotation + obs.rotationSpeed * dt) % (Math.PI * 2);
    }

    if (obs.hitFlash > 0) {
      obs.hitFlash = Math.max(0, obs.hitFlash - dt * 3.5);
    }
  }

  /**
   * Circle vs AABB collision with bounce response.
   */
  function resolveCircleRect(frisbee, rectX, rectY, rectW, rectH, restitution) {
    const f = frisbee.state;
    const halfW = rectW / 2;
    const halfH = rectH / 2;

    const closestX = Math.max(rectX - halfW, Math.min(f.x, rectX + halfW));
    const closestY = Math.max(rectY - halfH, Math.min(f.y, rectY + halfH));

    const dx = f.x - closestX;
    const dy = f.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq > f.radius * f.radius) return false;

    const dist = Math.sqrt(distSq) || 0.001;
    const nx = dx / dist;
    const ny = dy / dist;

    // Push frisbee out of overlap
    const overlap = f.radius - dist;
    f.x += nx * overlap;
    f.y += ny * overlap;

    // Reflect velocity along normal
    const dot = f.vx * nx + f.vy * ny;
    if (dot < 0) {
      f.vx = (f.vx - 2 * dot * nx) * restitution;
      f.vy = (f.vy - 2 * dot * ny) * restitution;
    }
    return true;
  }

  function resolveWindmill(frisbee, obs) {
    const f = frisbee.state;
    for (let i = 0; i < obs.bladeCount; i++) {
      const angle = obs.rotation + (i * Math.PI * 2) / obs.bladeCount;
      const endX = obs.x + Math.cos(angle) * obs.bladeLength;
      const endY = obs.y + Math.sin(angle) * obs.bladeLength;

      const hit = window.SkyboundPhysics.segmentCircleIntersects(
        obs.x,
        obs.y,
        endX,
        endY,
        f.x,
        f.y,
        f.radius + obs.bladeWidth * 0.5
      );

      if (hit) {
        const nx = Math.cos(angle + Math.PI / 2);
        const ny = Math.sin(angle + Math.PI / 2);
        const dot = f.vx * nx + f.vy * ny;
        f.vx = (f.vx - 2 * dot * nx) * obs.restitution;
        f.vy = (f.vy - 2 * dot * ny) * obs.restitution;
        f.x += nx * 8;
        f.y += ny * 8;
        return true;
      }
    }
    return false;
  }

  function update(dt, frisbee) {
    elapsed += dt;

    for (const obs of obstacles) {
      updateObstacleMotion(obs, dt);
    }

    if (frisbee && frisbee.state.isFlying) {
      for (const obs of obstacles) {
        let hit = false;

        if (obs.type === OBSTACLE_TYPES.WINDMILL) {
          hit = resolveWindmill(frisbee, obs);
        } else {
          hit = resolveCircleRect(frisbee, obs.x, obs.y, obs.width, obs.height, obs.restitution);
        }

        if (hit) {
          obs.hitFlash = 1;
          const sparkColor =
            obs.type === OBSTACLE_TYPES.CRYSTAL
              ? "#c4b5fd"
              : obs.type === OBSTACLE_TYPES.WINDMILL
              ? "#ffd166"
              : "#ffffff";
          spawnSparks(frisbee.state.x, frisbee.state.y, sparkColor);
          window.SkyboundAudio?.playObstacleHit();

          if (obs.isHazard) {
            frisbee.reset();
          }
        }
      }
    }

    for (let i = hitSparks.length - 1; i >= 0; i--) {
      const s = hitSparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) hitSparks.splice(i, 1);
    }
  }

  return {
    OBSTACLE_TYPES,
    loadObstacles,
    update,
    getObstacles: () => obstacles,
    getSparks: () => hitSparks
  };
})();
