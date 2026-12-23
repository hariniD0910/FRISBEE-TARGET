/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Reusable Flight Physics & Collision-Bounds Module
   ========================================================================== */

window.SkyboundPhysics = (function () {
  "use strict";

  const DEFAULT_GRAVITY = 460; // px/s^2
  const FIXED_DT = 1 / 120; // 120 Hz fixed physics step for frame-rate independence
  const MAX_FRAME_DT = 0.05; // Clamp large frame gaps (e.g., tab switch)

  /**
   * Advances a body's position and velocity by one step `dt` using
   * semi-implicit Euler integration (velocity updated first, then position).
   * Shared by both live flight and trajectory prediction for 100% parity.
   *
   * @param {{ x: number, y: number, vx: number, vy: number }} body
   * @param {number} dt - Time step in seconds
   * @param {{ gravity?: number, windX?: number, windY?: number }} [env]
   */
  function stepMotion(body, dt, env = {}) {
    const gravity = env.gravity ?? DEFAULT_GRAVITY;
    const windX = env.windX ?? 0;
    const windY = env.windY ?? 0;

    body.vx += windX * dt;
    body.vy += (gravity + windY) * dt;

    body.x += body.vx * dt;
    body.y += body.vy * dt;
  }

  /**
   * Advances a flying body using a fixed-timestep accumulator so motion
   * is identical across 30Hz, 60Hz, 120Hz, and 144Hz displays.
   *
   * @param {{ x: number, y: number, vx: number, vy: number, _accumulator?: number }} body
   * @param {number} frameDt - Raw frame delta time in seconds
   * @param {{ gravity?: number, windX?: number, windY?: number }} [env]
   */
  function integrateFixed(body, frameDt, env = {}) {
    const clampedDt = Math.min(Math.max(frameDt, 0), MAX_FRAME_DT);
    body._accumulator = (body._accumulator || 0) + clampedDt;

    while (body._accumulator >= FIXED_DT) {
      stepMotion(body, FIXED_DT, env);
      body._accumulator -= FIXED_DT;
    }
  }

  /**
   * Predicts future positions using the exact same `stepMotion` integrator
   * so the dotted trajectory matches actual flight.
   *
   * @param {{ x: number, y: number, vx: number, vy: number }} startState
   * @param {number} pointCount - Number of preview dots
   * @param {number} intervalSeconds - Time between preview dots
   * @param {{ gravity?: number, windX?: number, windY?: number }} [env]
   * @returns {Array<{ x: number, y: number }>}
   */
  function predictTrajectory(startState, pointCount = 16, intervalSeconds = 0.055, env = {}) {
    const sim = {
      x: startState.x,
      y: startState.y,
      vx: startState.vx,
      vy: startState.vy
    };

    const points = [];
    const subSteps = Math.max(1, Math.round(intervalSeconds / FIXED_DT));
    const subDt = intervalSeconds / subSteps;

    for (let i = 0; i < pointCount; i++) {
      for (let s = 0; s < subSteps; s++) {
        stepMotion(sim, subDt, env);
      }
      points.push({ x: sim.x, y: sim.y });
    }

    return points;
  }

  /**
   * Returns collision-ready circular bounds.
   */
  function getBoundingCircle(entity) {
    return {
      x: entity.x,
      y: entity.y,
      radius: entity.radius
    };
  }

  /**
   * Returns collision-ready axis-aligned bounding box (AABB).
   */
  function getAABB(entity) {
    return {
      left: entity.x - entity.radius,
      right: entity.x + entity.radius,
      top: entity.y - entity.radius,
      bottom: entity.y + entity.radius
    };
  }

  /**
   * Checks whether a line segment (x1, y1) -> (x2, y2) intersects a circle (cx, cy, r).
   * Prevents fast-moving frisbees from tunneling through targets.
   */
  function segmentCircleIntersects(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;

    if (lenSq === 0) {
      const distSq = (cx - x1) * (cx - x1) + (cy - y1) * (cy - y1);
      return distSq <= r * r;
    }

    let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));

    const closestX = x1 + t * dx;
    const closestY = y1 + t * dy;
    const distSq = (cx - closestX) * (cx - closestX) + (cy - closestY) * (cy - closestY);
    return distSq <= r * r;
  }

  /**
   * Checks whether a circular entity has left the playable flight boundaries.
   */
  function isOutOfBounds(entity, arenaWidth, arenaHeight, margin = 60) {
    return (
      entity.x + entity.radius < -margin ||
      entity.x - entity.radius > arenaWidth + margin ||
      entity.y - entity.radius > arenaHeight + margin ||
      entity.y + entity.radius < -arenaHeight * 0.5
    );
  }

  return {
    DEFAULT_GRAVITY,
    FIXED_DT,
    stepMotion,
    integrateFixed,
    predictTrajectory,
    getBoundingCircle,
    getAABB,
    segmentCircleIntersects,
    isOutOfBounds
  };
})();
