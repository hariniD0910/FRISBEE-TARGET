/* ==========================================================================
   SKYBOUND – THE FLOATING GARDENS
   5-Level Configurations (Targets + Fair Fantasy Obstacles)
   ========================================================================== */

window.SkyboundLevels = [
  {
    id: 1,
    name: "Sunburst Valley",
    subtitle: "Tutorial",
    targets: [
      { type: "stationary", x: 540, y: 390, points: 100 },
      { type: "stationary", x: 780, y: 320, points: 100 },
      { type: "stationary", x: 1010, y: 360, points: 150 }
    ],
    obstacles: [
      { type: "cloud", x: 660, y: 490, width: 110, height: 34, moveAxis: "y", amplitude: 22, speed: 1.1 }
    ]
  },
  {
    id: 2,
    name: "Azure Coast",
    subtitle: "Moving Targets",
    targets: [
      { type: "horizontal", x: 620, y: 320, amplitude: 80, speed: 1.5, points: 150 },
      { type: "vertical", x: 920, y: 350, amplitude: 75, speed: 1.7, points: 150 }
    ],
    obstacles: [
      { type: "platform", x: 760, y: 470, width: 130, height: 30, moveAxis: "x", amplitude: 55, speed: 1.2 }
    ]
  },
  {
    id: 3,
    name: "Crystal Canyon",
    subtitle: "Crystal Barriers",
    targets: [
      { type: "stationary", x: 660, y: 270, points: 150 },
      { type: "circular", x: 980, y: 330, orbitRadius: 55, speed: 1.8, points: 250 }
    ],
    obstacles: [
      { type: "crystal", x: 560, y: 420, width: 34, height: 110 },
      { type: "crystal", x: 820, y: 250, width: 34, height: 95, moveAxis: "y", amplitude: 35, speed: 1.3 }
    ]
  },
  {
    id: 4,
    name: "Neon Metropolis",
    subtitle: "Magical Windmills",
    targets: [
      { type: "horizontal", x: 640, y: 260, amplitude: 70, speed: 1.7, points: 200 },
      { type: "circular", x: 1020, y: 310, orbitRadius: 60, speed: 2.0, points: 250 }
    ],
    obstacles: [
      { type: "windmill", x: 790, y: 360, bladeCount: 4, bladeLength: 65, rotationSpeed: 1.5 },
      { type: "boundary", x: 640, y: 690, width: 1200, height: 44 }
    ]
  },
  {
    id: 5,
    name: "Aurora Grand Arena",
    subtitle: "Final Championship",
    targets: [
      { type: "vertical", x: 580, y: 300, amplitude: 70, speed: 1.9, points: 200 },
      { type: "circular", x: 880, y: 270, orbitRadius: 55, speed: 2.1, points: 250 },
      { type: "circular", x: 1080, y: 350, orbitRadius: 50, speed: 2.3, points: 300 }
    ],
    obstacles: [
      { type: "cloud", x: 460, y: 430, width: 105, height: 32, moveAxis: "y", amplitude: 30, speed: 1.4 },
      { type: "windmill", x: 740, y: 350, bladeCount: 4, bladeLength: 62, rotationSpeed: 1.7 },
      { type: "platform", x: 960, y: 480, width: 120, height: 28, moveAxis: "x", amplitude: 60, speed: 1.5 }
    ]
  }
];
