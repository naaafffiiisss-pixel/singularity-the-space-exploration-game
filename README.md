# SINGULARITY — Deep Space Protocol

A browser-based 3D space exploration and combat prototype built with Three.js and Vite.

## Play
Install dependencies and run:
```bash
npm install
npm run dev
``
Build production assets:
```bash
npm run build
npm run preview
``

## Controls
- **W A S D / Arrow keys** — steer the spacecraft
- **Space** — fire at hostile drones
- **Shift** — boost
- **Mouse** — adjust camera view
- **Esc** — pause / resume

## Current systems
- Procedural star field, nebula clouds, textured planet, moon and asteroid field
- Detailed player spacecraft with engine glow and cockpit
- Hostile drone models, incoming projectiles, hit points and destruction particles
- Hull and shield telemetry, mission HUD, tactical radar and signal scanner
- Responsive layout and high-performance WebGL rendering

## Deployment
For Netlify: build command `npm run build`; publish directory `dist`. No paid assets or services are required. Google Fonts are an optional remote visual enhancement; system fallbacks are included.
