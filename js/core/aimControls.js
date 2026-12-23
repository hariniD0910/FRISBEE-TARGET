/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Pointer / Touch / Mouse Aiming Controls (Separate from Rendering)
   ========================================================================== */

window.SkyboundAimControls = (function () {
  "use strict";

  let activePointerId = null;

  /**
   * Converts client pointer coordinates to logical 1280x720 canvas coordinates.
   */
  function toLogicalCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function attach(canvas) {
    if (!canvas) return;

    canvas.addEventListener("pointerdown", (event) => {
      if (!window.SkyboundState.isGameplayInputAllowed()) return;
      if (activePointerId !== null) return;

      const pos = toLogicalCoords(canvas, event.clientX, event.clientY);
      if (window.SkyboundFrisbee.beginAim(pos.x, pos.y)) {
        activePointerId = event.pointerId;
        canvas.setPointerCapture(event.pointerId);
      }
    });

    canvas.addEventListener("pointermove", (event) => {
      if (event.pointerId !== activePointerId) return;
      const pos = toLogicalCoords(canvas, event.clientX, event.clientY);
      window.SkyboundFrisbee.updateAim(pos.x, pos.y);
    });

    const endPointer = (event, cancelled = false) => {
      if (event.pointerId !== activePointerId) return;
      activePointerId = null;

      if (cancelled) {
        window.SkyboundFrisbee.cancelAim();
      } else {
        window.SkyboundFrisbee.releaseAim();
      }
    };

    canvas.addEventListener("pointerup", (e) => endPointer(e, false));
    canvas.addEventListener("pointercancel", (e) => endPointer(e, true));
  }

  return { attach };
})();
