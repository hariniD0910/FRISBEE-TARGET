# Skybound – The Floating Gardens

A 2D HTML5 Canvas sports arcade game set in a dreamy floating-garden world. Aim, curve, and glide your frisbee through golden target rings while navigating moving hazards and shifting winds across five handcrafted levels.

## Controls
- **Aim & Power:** Click (or touch) and drag back on the frisbee.
  - **Angle:** Drag direction sets the launch angle.
  - **Power:** Drag distance sets throw power (up to the maximum power limit).
- **Throw:** Release to launch the frisbee along the predicted trajectory.
- **Pause / Restart:** Use the top-right HUD buttons during gameplay.

## The Five Levels
1. **Sunrise Garden** *(Tutorial)* — Learn aiming, power, trajectory preview, and scoring.
2. **Cloud Bridge** — Floating stone bridge with moving cloud barriers and moving targets.
3. **Crystal Falls** — Crystal waterfall environment with headwinds and crystal obstacles.
4. **Rainbow Canopy** — Rainbow bridge, rotating magical windmill, and shifting wind direction.
5. **Celestial Crown** — Golden championship arena combining moving targets, windmills, and dynamic winds.

## Project Folder Structure
```text
FRISBEE TARGET/
├── index.html                  # Entry point, 1280x720 canvas & UI screens
├── style.css                   # Design tokens, HUD, menus & responsive styles
├── README.md                   # Game overview, controls & launch guide
├── js/
│   ├── main.js                 # Game loop, resize handler & state wiring
│   ├── core/
│   │   ├── aimControls.js      # Pointer/touch/mouse aiming input
│   │   ├── audioManager.js     # Web Audio API sound effects & volume
│   │   ├── gameState.js        # 9-state manager, 3-star ratings & unlocks
│   │   └── physics.js          # Fixed-timestep flight & segment collisions
│   ├── entities/
│   │   ├── frisbee.js          # Frisbee entity & aiming state
│   │   ├── obstacleManager.js  # 5 fantasy obstacle types & interactions
│   │   └── targetManager.js    # Moving targets, particles & scoring
│   ├── levels/
│   │   ├── levelConfigs.js     # Data-driven 5-level configs & loader
│   │   └── sunriseTutorial.js  # Level 1 progressive tutorial & win/loss
│   └── ui/
│       ├── designTokens.js     # JS design tokens for Canvas
│       ├── environmentRenderer.js # 2D floating-garden Canvas renderer
│       ├── frisbeeRenderer.js  # Frisbee, trail & aim guide renderer
│       ├── hudController.js    # Live HUD synchronized with game state
│       ├── levelOverlay.js     # Level Complete, Game Over & Victory modals
│       ├── navigationController.js # Main Menu, Level Select, Settings & Pause
│       ├── obstacleRenderer.js # Fantasy obstacle Canvas renderer
│       └── targetRenderer.js   # Target rings, shockwaves & popups
└── assets/                     # Optional images, illustrations & audio
```

## How to Run Locally
1. **Direct Browser Open:** Double-click `index.html` to launch immediately in any modern browser.
2. **Local Static Server:** Run `python -m http.server 8000` in the project directory and open `http://localhost:8000`.

## Technologies Used
- **HTML5 Canvas** (`1280×720` logical resolution with responsive aspect-ratio scaling)
- **CSS3** (Custom properties, gradients, frosted cloud-glass UI, responsive media queries)
- **Vanilla JavaScript** (Modular IIFE architecture, zero frameworks, zero build tools)
- **Web Audio API** (Procedural sound effects with volume controls and graceful fallback)
