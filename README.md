# PressLab (TypeStudio)

A 3D studio typewriter trainer built with **Three.js** and **Vite**.

## Features

- **Slanted 3D mechanical keyboard** (60% ANSI layout) tilted into the screen with sculpted beveled keycaps, canvas legends, homing bars on `F`/`J`, spring press physics, next-key glow hints (including `Shift`), and click-to-type support.
- **Extruded beveled 3D typography** floating above the keyboard with a sliding cursor bar, per-character pop/shake feedback, and auto-scaling for 1 to 6 words at once.
- **Studio lighting & themes**: curved cyclorama backdrop, three-point softbox lighting, `RoomEnvironment` reflections, camera parallax, and toggleable **Daylight** / **Darkroom** presets.
- **Modes & decks**: Flow and timed (`15s` / `30s` / `60s`) sessions, `Common` / `Studio` / `Code` / `Custom` word decks, adjustable keyboard slant, and live `WPM`, `ACC`, and `WORDS` stats.
- **Synthesized Web Audio** keystroke profiles: `Thock`, `Typewriter`, and `Mute`.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
