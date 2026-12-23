/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Web Audio API Sound Manager (Zero-Dependency Procedural SFX + Fallbacks)
   ========================================================================== */

window.SkyboundAudio = (function () {
  "use strict";

  let ctx = null;
  let sfxVolume = 0.7;
  let musicVolume = 0.4;
  let sfxEnabled = true;

  function ensureContext() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "sine", gainVal = 0.2, delay = 0) {
    if (!sfxEnabled || sfxVolume <= 0) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal * sfxVolume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setSfxVolume(val) {
      sfxVolume = Math.max(0, Math.min(1, val));
    },
    setMusicVolume(val) {
      musicVolume = Math.max(0, Math.min(1, val));
    },
    setSfxEnabled(enabled) {
      sfxEnabled = Boolean(enabled);
    },
    getVolumes() {
      return { sfxVolume, musicVolume, sfxEnabled };
    },
    playClick() {
      playTone(540, 0.07, "triangle", 0.14);
    },
    playThrow() {
      playTone(280, 0.14, "sine", 0.16);
      playTone(420, 0.12, "triangle", 0.1, 0.04);
    },
    playTargetHit() {
      playTone(587.33, 0.18, "sine", 0.22);
      playTone(880, 0.24, "triangle", 0.18, 0.06);
    },
    playBullseye() {
      playTone(659.25, 0.2, "sine", 0.24);
      playTone(987.77, 0.25, "sine", 0.22, 0.06);
      playTone(1318.51, 0.32, "triangle", 0.2, 0.12);
    },
    playObstacleHit() {
      playTone(165, 0.14, "triangle", 0.22);
    },
    playLevelComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(f, 0.25, "triangle", 0.2, i * 0.08);
      });
    },
    playVictory() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        playTone(f, 0.35, "sine", 0.24, i * 0.1);
      });
    }
  };
})();
