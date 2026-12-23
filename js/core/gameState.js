/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Game State Management System (Modular & Beginner-Friendly)
   ========================================================================== */

window.GAME_STATES = Object.freeze({
  LOADING: "LOADING",
  MAIN_MENU: "MAIN_MENU",
  LEVEL_SELECT: "LEVEL_SELECT",
  TUTORIAL: "TUTORIAL",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_OVER: "GAME_OVER",
  FINAL_VICTORY: "FINAL_VICTORY"
});

window.SkyboundState = (function () {
  "use strict";

  const S = window.GAME_STATES;
  const TOTAL_LEVELS = 5;

  // Core state & progression data
  const store = {
    currentState: S.LOADING,
    previousState: null,
    currentLevelIndex: 0, // 0-based (0..4)
    unlockedLevelIndex: 0, // Highest unlocked level
    levelTimer: 0,
    score: 0,
    lastResult: null,
    levelProgress: Array.from({ length: TOTAL_LEVELS }, () => ({
      completed: false,
      stars: 0,
      bestScore: 0
    }))
  };

  // Registered state lifecycle handlers: { [stateName]: { onEnter, onExit, update, render, handleInput } }
  const stateHandlers = {};
  const listeners = new Set();

  /**
   * Registers lifecycle callbacks for a specific game state.
   */
  function registerState(stateName, handlers) {
    stateHandlers[stateName] = handlers || {};
  }

  /**
   * Subscribes a listener to state changes: fn(newState, prevState, storeSnapshot)
   */
  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  /**
   * Reusable state transition function.
   */
  function setState(nextState, payload) {
    if (!Object.values(S).includes(nextState)) {
      console.warn(`[SkyboundState] Unknown state: ${nextState}`);
      return false;
    }

    const prevState = store.currentState;
    if (prevState === nextState && !payload?.force) {
      return false;
    }

    // Exit previous state
    if (stateHandlers[prevState]?.onExit) {
      stateHandlers[prevState].onExit(store);
    }

    store.previousState = prevState;
    store.currentState = nextState;

    // Enter new state
    if (stateHandlers[nextState]?.onEnter) {
      stateHandlers[nextState].onEnter(store, payload);
    }

    // Notify subscribers
    const snapshot = getSnapshot();
    listeners.forEach((fn) => fn(nextState, prevState, snapshot));
    return true;
  }

  /**
   * Returns a read-only snapshot of current state and progression.
   */
  function getSnapshot() {
    return Object.freeze({ ...store });
  }

  function getState() {
    return store.currentState;
  }

  /**
   * 1. Only the active game state receives gameplay input.
   */
  function isGameplayInputAllowed() {
    return store.currentState === S.PLAYING;
  }

  function dispatchInput(inputEvent) {
    const activeHandler = stateHandlers[store.currentState];
    if (activeHandler?.handleInput) {
      activeHandler.handleInput(inputEvent, store);
    }
  }

  /**
   * 2. Pausing stops gameplay timers and moving objects.
   */
  function update(dt) {
    if (store.currentState === S.PLAYING) {
      store.levelTimer += dt;
    }

    const activeHandler = stateHandlers[store.currentState];
    if (activeHandler?.update && store.currentState !== S.PAUSED) {
      activeHandler.update(dt, store);
    }
  }

  function render(ctx, width, height) {
    const activeHandler = stateHandlers[store.currentState];
    if (activeHandler?.render) {
      activeHandler.render(ctx, width, height, store);
    }
  }

  // ========================================================================
  // Reusable Convenience Transition Functions
  // ========================================================================

  function goToMainMenu() {
    return setState(S.MAIN_MENU, { force: true });
  }

  function goToLevelSelect() {
    return setState(S.LEVEL_SELECT);
  }

  function openTutorial() {
    return setState(S.TUTORIAL);
  }

  function startLevel(levelIndex = store.currentLevelIndex) {
    if (levelIndex < 0 || levelIndex >= TOTAL_LEVELS) return false;
    if (levelIndex > store.unlockedLevelIndex) return false;

    store.currentLevelIndex = levelIndex;
    store.levelTimer = 0;
    store.score = 0;
    store.lastResult = null;
    return setState(S.PLAYING, { force: true });
  }

  function pauseGame() {
    if (store.currentState !== S.PLAYING) return false;
    return setState(S.PAUSED);
  }

  function resumeGame() {
    if (store.currentState !== S.PAUSED) return false;
    return setState(S.PLAYING);
  }

  /**
   * 3. Restarting resets the active level.
   */
  function restartLevel() {
    return startLevel(store.currentLevelIndex);
  }

  /**
   * Calculates 1-3 stars from actual gameplay performance.
   */
  function calculateStars(levelIndex, finalScore) {
    const level = window.SkyboundLevels?.[levelIndex];
    const req = level?.requiredScore ?? 200;
    const throwsUsed = window.SkyboundFrisbee?.state?.throwsUsed ?? 0;
    const maxThrows = level?.maxThrows ?? 5;

    if (finalScore >= req * 1.4 && throwsUsed <= maxThrows - 1) return 3;
    if (finalScore >= req * 1.15) return 2;
    return 1;
  }

  /**
   * 4. Level completion correctly unlocks the next level & records stars/best score.
   */
  function completeLevel(finalScore = store.score) {
    if (store.currentState !== S.PLAYING) return false;

    const stars = calculateStars(store.currentLevelIndex, finalScore);
    const entry = store.levelProgress[store.currentLevelIndex];
    entry.completed = true;
    entry.stars = Math.max(entry.stars, stars);
    entry.bestScore = Math.max(entry.bestScore, finalScore);

    store.score = finalScore;
    store.lastResult = {
      levelIndex: store.currentLevelIndex,
      score: finalScore,
      stars,
      bestScore: entry.bestScore,
      time: store.levelTimer
    };

    const nextIndex = store.currentLevelIndex + 1;
    if (nextIndex < TOTAL_LEVELS && nextIndex > store.unlockedLevelIndex) {
      store.unlockedLevelIndex = nextIndex;
    }

    if (store.currentLevelIndex >= TOTAL_LEVELS - 1) {
      return setState(S.FINAL_VICTORY);
    }

    return setState(S.LEVEL_COMPLETE);
  }

  function triggerGameOver(reason = "Out of throws") {
    if (store.currentState !== S.PLAYING) return false;
    store.lastResult = { reason, score: store.score, time: store.levelTimer };
    return setState(S.GAME_OVER);
  }

  return {
    registerState,
    subscribe,
    setState,
    getState,
    getSnapshot,
    isGameplayInputAllowed,
    dispatchInput,
    update,
    render,
    goToMainMenu,
    goToLevelSelect,
    openTutorial,
    startLevel,
    pauseGame,
    resumeGame,
    restartLevel,
    completeLevel,
    triggerGameOver
  };
})();
