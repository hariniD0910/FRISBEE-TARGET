/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Target System: Movement Types, Segment Collision, Particles & Scoring
   ========================================================================== */

window.SkyboundTargets = (function () {
  "use strict";

  const TARGET_TYPES = Object.freeze({
    STATIONARY: "stationary",
    HORIZONTAL: "horizontal",
    VERTICAL: "vertical",
    CIRCULAR: "circular"
  });

  let targets = [];
  let particles = [];
  let popups = [];
  let totalScore = 0;
  let elapsed = 0;

  /**
   * Creates a normalized target object from level configuration.
   */
  function createTarget(cfg, index) {
    return {
      id: cfg.id ?? `target-${index}`,
      type: cfg.type || TARGET_TYPES.STATIONARY,
      baseX: cfg.x,
      baseY: cfg.y,
      x: cfg.x,
      y: cfg.y,
      radius: cfg.radius ?? 30,
      amplitude: cfg.amplitude ?? 70,
      orbitRadius: cfg.orbitRadius ?? 55,
      speed: cfg.speed ?? 1.6,
      phase: cfg.phase ?? index * 0.9,
      points: cfg.points ?? (cfg.type === TARGET_TYPES.CIRCULAR ? 250 : cfg.type === TARGET_TYPES.STATIONARY ? 100 : 150),
      isHit: false,
      activationTime: 0, // 0 -> 1 animation after hit
      pulsePhase: index * 1.1
    };
  }

  function loadTargets(configs = []) {
    targets = configs.map((cfg, i) => createTarget(cfg, i));
    particles = [];
    popups = [];
    totalScore = 0;
    elapsed = 0;
  }

  function spawnHitParticles(x, y) {
    const colors = ["#22d3ee", "#ffd166", "#fff7d6", "#5eead4"];
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
      const speed = 90 + Math.random() * 170;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3 + Math.random() * 3.5,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        color: colors[i % colors.length]
      });
    }
  }

  function spawnScorePopup(x, y, points) {
    popups.push({
      x,
      y: y - 16,
      text: `+${points}`,
      life: 0.9,
      maxLife: 0.9
    });
  }

  function updateTargetPosition(t) {
    const angle = elapsed * t.speed + t.phase;
    switch (t.type) {
      case TARGET_TYPES.HORIZONTAL:
        t.x = t.baseX + Math.sin(angle) * t.amplitude;
        t.y = t.baseY;
        break;
      case TARGET_TYPES.VERTICAL:
        t.x = t.baseX;
        t.y = t.baseY + Math.sin(angle) * t.amplitude;
        break;
      case TARGET_TYPES.CIRCULAR:
        t.x = t.baseX + Math.cos(angle) * t.orbitRadius;
        t.y = t.baseY + Math.sin(angle) * t.orbitRadius;
        break;
      case TARGET_TYPES.STATIONARY:
      default:
        t.x = t.baseX;
        t.y = t.baseY + Math.sin(elapsed * 1.5 + t.phase) * 4;
        break;
    }
  }

  function update(dt, frisbee) {
    elapsed += dt;

    // Update target positions & activation animations
    for (const t of targets) {
      if (!t.isHit) {
        updateTargetPosition(t);
        t.pulsePhase += dt * 3;
      } else if (t.activationTime < 1) {
        t.activationTime = Math.min(1, t.activationTime + dt * 2.4);
      }
    }

    // 5. Segment-based collision check (prevents tunneling & duplicate points)
    if (frisbee && frisbee.state.isFlying) {
      const f = frisbee.state;
      for (const t of targets) {
        if (t.isHit) continue; // Prevent duplicate points from a single collision

        const combinedRadius = f.radius + t.radius * 0.85;
        const hit = window.SkyboundPhysics.segmentCircleIntersects(
          f.prevX,
          f.prevY,
          f.x,
          f.y,
          t.x,
          t.y,
          combinedRadius
        );

        if (hit) {
          t.isHit = true;
          t.activationTime = 0.01;
          totalScore += t.points;
          spawnHitParticles(t.x, t.y);
          spawnScorePopup(t.x, t.y, t.points);
          window.SkyboundAudio?.playTargetHit();
        }
      }
    }

    // Update hit particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update score popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 36 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
  }

  return {
    TARGET_TYPES,
    loadTargets,
    update,
    getTargets: () => targets,
    getParticles: () => particles,
    getPopups: () => popups,
    getScore: () => totalScore,
    getRemainingCount: () => targets.filter((t) => !t.isHit).length
  };
})();
