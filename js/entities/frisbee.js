/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Frisbee Entity & Aiming State (Separate from Rendering & DOM Controls)
   ========================================================================== */

window.SkyboundFrisbee = (function () {
  "use strict";

  const ANCHOR_X = 225;
  const ANCHOR_Y = 485;
  const MAX_DRAG_DISTANCE = 180;
  const MAX_LAUNCH_SPEED = 940;
  const GRAVITY = 460;
  const MIN_POWER_THRESHOLD = 0.08;

  const state = {
    anchorX: ANCHOR_X,
    anchorY: ANCHOR_Y,
    x: ANCHOR_X,
    y: ANCHOR_Y,
    prevX: ANCHOR_X,
    prevY: ANCHOR_Y,
    vx: 0,
    vy: 0,
    _accumulator: 0,
    radius: 24,
    rotation: 0,
    idleSpinSpeed: 1.2,
    flightSpinSpeed: 12.0,
    isFlying: false,
    isAiming: false,
    aimAngle: -Math.PI / 4,
    aimPower: 0, // 0.0 to 1.0
    maxDragDistance: MAX_DRAG_DISTANCE,
    maxLaunchSpeed: MAX_LAUNCH_SPEED,
    gravity: GRAVITY,
    windX: 0,
    windY: 0,
    throwsUsed: 0
  };

  function reset() {
    state.x = state.anchorX;
    state.y = state.anchorY;
    state.prevX = state.anchorX;
    state.prevY = state.anchorY;
    state.vx = 0;
    state.vy = 0;
    state._accumulator = 0;
    state.isFlying = false;
    state.isAiming = false;
    state.aimPower = 0;
  }

  function beginAim(worldX, worldY) {
    // 10. Prevent aiming when the frisbee is already flying
    if (state.isFlying) return false;

    const dx = worldX - state.x;
    const dy = worldY - state.y;
    const hitRadius = state.radius * 3.2; // Generous touch/mouse grab area
    if (dx * dx + dy * dy > hitRadius * hitRadius) {
      return false;
    }

    state.isAiming = true;
    updateAim(worldX, worldY);
    return true;
  }

  function updateAim(worldX, worldY) {
    if (!state.isAiming || state.isFlying) return;

    // Slingshot-style: drag back to aim forward
    const dx = state.anchorX - worldX;
    const dy = state.anchorY - worldY;
    const rawDist = Math.hypot(dx, dy);

    // 9. Maximum power limit
    const clampedDist = Math.min(rawDist, state.maxDragDistance);
    state.aimPower = clampedDist / state.maxDragDistance;

    if (rawDist > 1) {
      state.aimAngle = Math.atan2(dy, dx);
    }
  }

  function releaseAim() {
    if (!state.isAiming) return false;
    state.isAiming = false;

    if (state.aimPower < MIN_POWER_THRESHOLD) {
      state.aimPower = 0;
      return false;
    }

    const speed = state.aimPower * state.maxLaunchSpeed;
    state.vx = Math.cos(state.aimAngle) * speed;
    state.vy = Math.sin(state.aimAngle) * speed;
    state.isFlying = true;
    state.throwsUsed += 1;
    window.SkyboundAudio?.playThrow();
    return true;
  }

  function cancelAim() {
    state.isAiming = false;
    state.aimPower = 0;
  }

  function update(dt, boundsWidth = 1280, boundsHeight = 720) {
    const spin = state.isFlying ? state.flightSpinSpeed : state.idleSpinSpeed;
    state.rotation = (state.rotation + spin * dt) % (Math.PI * 2);

    if (state.isFlying) {
      state.prevX = state.x;
      state.prevY = state.y;

      window.SkyboundPhysics.integrateFixed(state, dt, {
        gravity: state.gravity,
        windX: state.windX,
        windY: state.windY
      });

      if (window.SkyboundPhysics.isOutOfBounds(state, boundsWidth, boundsHeight)) {
        reset();
      }
    }
  }

  function getTrajectoryPoints(steps = 16, stepDt = 0.055) {
    if (!state.isAiming || state.aimPower < MIN_POWER_THRESHOLD) {
      return [];
    }

    const speed = state.aimPower * state.maxLaunchSpeed;
    const startState = {
      x: state.anchorX,
      y: state.anchorY,
      vx: Math.cos(state.aimAngle) * speed,
      vy: Math.sin(state.aimAngle) * speed
    };

    return window.SkyboundPhysics.predictTrajectory(startState, steps, stepDt, {
      gravity: state.gravity,
      windX: state.windX,
      windY: state.windY
    });
  }

  function getBounds() {
    return {
      circle: window.SkyboundPhysics.getBoundingCircle(state),
      aabb: window.SkyboundPhysics.getAABB(state)
    };
  }

  return {
    state,
    reset,
    beginAim,
    updateAim,
    releaseAim,
    cancelAim,
    update,
    getTrajectoryPoints,
    getBounds
  };
})();
