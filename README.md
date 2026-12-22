# SINGULARITY — Space Exploration Game

A free-to-host browser prototype for a larger space exploration and science-fiction game.

## Current prototype
- Real-time 3D scene rendered with Three.js.
- A controllable spacecraft, a distant planet, and a star field.
- Hostile robotic drones (no civilian or human targets).
- Basic projectile combat and sector-clear feedback.
- Responsive HUD.

## Controls
- **W / A / S / D** or **Arrow keys** — move the spacecraft.
- **Space** — fire at hostile drones.
- **Mouse movement** — subtle camera look.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

The production output is generated in `dist/`. It can be deployed on Netlify's free tier with build command `npm run build` and publish directory `dist`.

## Roadmap
This is the first playable foundation, not the complete game. Planned systems include planetary exploration, base construction, robotics, spacecraft engineering, scientific instruments, astrophysics, black-hole research, gravitational-wave observation, and interstellar travel.
