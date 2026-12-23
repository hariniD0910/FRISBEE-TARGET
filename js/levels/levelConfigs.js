/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   Data-Driven 5-Level Configuration & Reusable Level Loader
   ========================================================================== */

window.SkyboundLevels = [
  {
    id: 1,
    name: "Sunrise Garden",
    subtitle: "Tutorial",
    theme: {
      name: "sunrise",
      skyTop: "#2f6fd6",
      skyMid: "#7ec8f8",
      skyBottom: "#cceeff",
      accent: "#ffd166"
    },
    playerStart: { x: 225, y: 485 },
    targets: [
      { type: "stationary", x: 540, y: 400, points: 100 },
      { type: "stationary", x: 780, y: 330, points: 100 },
      { type: "stationary", x: 1010, y: 360, points: 150 }
    ],
    obstacles: [
      { type: "cloud", x: 660, y: 495, width: 110, height: 32, moveAxis: "y", amplitude: 20, speed: 1.0 }
    ],
    wind: { x: 0, y: 0 },
    timeLimit: 65,
    maxThrows: 6,
    requiredScore: 200,
    instructions: "Drag back on the frisbee to aim, then release to glide through the golden rings."
  },
  {
    id: 2,
    name: "Cloud Bridge",
    subtitle: "Moving Targets & Cloud Hazards",
    theme: {
      name: "cloud-bridge",
      skyTop: "#2b67c9",
      skyMid: "#8ad4ff",
      skyBottom: "#e4f4ff",
      accent: "#5eead4"
    },
    playerStart: { x: 225, y: 485 },
    targets: [
      { type: "horizontal", x: 590, y: 310, amplitude: 75, speed: 1.5, points: 150 },
      { type: "vertical", x: 870, y: 330, amplitude: 80, speed: 1.7, points: 200 },
      { type: "horizontal", x: 1060, y: 240, amplitude: 55, speed: 1.9, points: 200 }
    ],
    obstacles: [
      { type: "cloud", x: 500, y: 410, width: 105, height: 32, moveAxis: "y", amplitude: 48, speed: 1.4 },
      { type: "cloud", x: 740, y: 260, width: 110, height: 34, moveAxis: "x", amplitude: 50, speed: 1.2 },
      { type: "platform", x: 760, y: 470, width: 130, height: 28, moveAxis: "x", amplitude: 55, speed: 1.2 }
    ],
    wind: { x: 18, y: 0 },
    timeLimit: 55,
    maxThrows: 5,
    requiredScore: 350,
    instructions: "Time your throws past the drifting cloud barriers over the floating stone bridge."
  },
  {
    id: 3,
    name: "Crystal Falls",
    subtitle: "Crystal Barriers",
    theme: {
      name: "crystal-falls",
      skyTop: "#3659b8",
      skyMid: "#7ec8f8",
      skyBottom: "#ede9fe",
      accent: "#c4b5fd"
    },
    playerStart: { x: 225, y: 485 },
    targets: [
      { type: "stationary", x: 660, y: 265, points: 150 },
      { type: "circular", x: 980, y: 330, orbitRadius: 55, speed: 1.8, points: 250 }
    ],
    obstacles: [
      { type: "crystal", x: 560, y: 420, width: 34, height: 110 },
      { type: "crystal", x: 820, y: 250, width: 34, height: 95, moveAxis: "y", amplitude: 35, speed: 1.3 }
    ],
    wind: { x: -24, y: 0 },
    timeLimit: 55,
    maxThrows: 5,
    requiredScore: 350,
    instructions: "Arc your throws over the crystal pillars and account for the light headwind."
  },
  {
    id: 4,
    name: "Rainbow Canopy",
    subtitle: "Wind & Windmills",
    theme: {
      name: "rainbow-canopy",
      skyTop: "#2b5ab8",
      skyMid: "#67e8f9",
      skyBottom: "#fef3c7",
      accent: "#f472b6"
    },
    playerStart: { x: 225, y: 485 },
    targets: [
      { type: "horizontal", x: 640, y: 260, amplitude: 70, speed: 1.7, points: 200 },
      { type: "circular", x: 1020, y: 310, orbitRadius: 60, speed: 2.0, points: 250 }
    ],
    obstacles: [
      { type: "windmill", x: 790, y: 360, bladeCount: 4, bladeLength: 65, rotationSpeed: 1.5 },
      { type: "boundary", x: 640, y: 690, width: 1200, height: 44 }
    ],
    wind: { x: 35, y: -12 },
    timeLimit: 55,
    maxThrows: 5,
    requiredScore: 400,
    instructions: "Time your throw past the rotating windmill blades and ride the updraft."
  },
  {
    id: 5,
    name: "Celestial Crown",
    subtitle: "Final Championship",
    theme: {
      name: "celestial-crown",
      skyTop: "#1e3a8a",
      skyMid: "#6366f1",
      skyBottom: "#fde68a",
      accent: "#ffd166"
    },
    playerStart: { x: 225, y: 485 },
    targets: [
      { type: "vertical", x: 580, y: 300, amplitude: 70, speed: 1.9, points: 200 },
      { type: "circular", x: 880, y: 270, orbitRadius: 55, speed: 2.1, points: 250 },
      { type: "circular", x: 1080, y: 350, orbitRadius: 50, speed: 2.3, points: 300 }
    ],
    obstacles: [
      { type: "cloud", x: 460, y: 430, width: 105, height: 32, moveAxis: "y", amplitude: 30, speed: 1.4 },
      { type: "windmill", x: 740, y: 350, bladeCount: 4, bladeLength: 62, rotationSpeed: 1.7 },
      { type: "platform", x: 960, y: 480, width: 120, height: 28, moveAxis: "x", amplitude: 60, speed: 1.5 }
    ],
    wind: { x: -40, y: 15 },
    timeLimit: 50,
    maxThrows: 5,
    requiredScore: 500,
    instructions: "Master every skill—wind, timing, and precision—to claim the Celestial Crown!"
  }
];

/**
 * Reusable level-loading function.
 * Applies level data to the frisbee, targets, and obstacles without duplicating gameplay code.
 */
window.SkyboundLevelLoader = {
  loadLevel(levelIndex) {
    const level = window.SkyboundLevels[levelIndex] || window.SkyboundLevels[0];

    const f = window.SkyboundFrisbee;
    f.state.anchorX = level.playerStart.x;
    f.state.anchorY = level.playerStart.y;
    f.state.windX = level.wind.x;
    f.state.windY = level.wind.y;
    f.state.throwsUsed = 0;
    f.reset();

    window.SkyboundTargets.loadTargets(level.targets);
    window.SkyboundObstacles.loadObstacles(level.obstacles);

    return level;
  }
};
