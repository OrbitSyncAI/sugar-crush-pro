# Sugar Crush Pro — Project Architecture & Specification

## Overview
**Sugar Crush Pro** is a full-featured, production-ready Match-3 candy puzzle game (Candy Crush style) built for **Android (APK)**, **iOS**, and **Web** using HTML5 Canvas, Vite, and Capacitor 7.

- **Repository**: `https://github.com/OrbitSyncAI/sugar-crush-pro`
- **App ID**: `com.sugarcrush.pro`
- **Version**: `1.0.0`

## Tech Stack
- **Frontend / Game Engine**: Vanilla ES Modules + HTML5 High-DPI Canvas (`src/engine.js`, `src/renderer.js`)
- **Audio**: Zero-dependency Web Audio API synthesizer (`src/audio.js`)
- **Build Tool**: Vite 6
- **Mobile Runtime**: Capacitor 7 (`@capacitor/android`, `@capacitor/ios`, `@capacitor/core`)
- **Effects**: `canvas-confetti` for level victory & daily reward celebrations
- **CI/CD**: GitHub Actions (manual `workflow_dispatch` only — compiles APK/iOS only when requested)

## Core Features
1. **50 Handcrafted & Balanced Levels** (`src/levels.js`)
   - Score targets, Jelly clearing (1 & 2 layer), Candy color collection, and multi-layer Frosting obstacles.
   - Shaped boards with cutouts for classic puzzle variety.
2. **Real Match-3 Mechanics** (`src/engine.js`)
   - Zero initial matches on spawn, dead-board detection & auto-shuffle.
   - Idle hint glow after 3.8s.
   - Both **touch/pointer swipe** and **tap-to-swap** controls.
   - Special candies:
     - **Striped (H/V)** — match 4
     - **Wrapped Bomb** — L or T shape match
     - **Color Bomb** — match 5
   - Special-to-Special combos:
     - Color Bomb + Color Bomb (board wipe)
     - Color Bomb + Normal (clear all of color)
     - Wrapped + Wrapped (5x5 blast)
     - Striped + Wrapped (3-row + 3-col giant cross)
     - Striped + Striped (row + col cross)
   - Cascades, escalating combo popups (`SWEET!`, `TASTY!`, `DELICIOUS!`, `DIVINE!`, `SUGAR CRUSH!`), and Sugar Crush bonus finale.
3. **Progression & Economy** (`src/storage.js`)
   - Persistent `localStorage` save (unlocked level, 1–3 stars per level, high scores, coins, boosters).
   - 5-life system with live 20-minute recharge timer.
   - Daily reward claim button (+100 coins, +1 hammer, full lives).
   - Boosters: Lollipop Hammer, Free Swap, Color Bomb.
4. **High-DPI Canvas Renderer** (`src/renderer.js`)
   - 6 distinct colorblind-friendly candy shapes with specular highlights & drop shadows.
   - Smooth spring animations, beams, particle bursts, screen shake, and floating score text.

## Folder Structure
```
sugar-crush-pro/
├── .github/workflows/
│   ├── build-android.yml   # Manual-only Android APK build
│   └── build-ios.yml       # Manual-only iOS build check
├── src/
│   ├── audio.js            # Web Audio SFX engine
│   ├── engine.js           # Match-3 logic, combos, cascades, boosters
│   ├── levels.js           # 50 levels + candy palette
│   ├── main.js             # UI screens, level map, HUD, input wiring
│   ├── renderer.js         # High-DPI Canvas renderer
│   ├── storage.js          # Save state, lives timer, daily rewards
│   └── styles.css          # Mobile-first Candy Kingdom theme + safe areas
├── android/                # Native Capacitor Android project
├── ios/                    # Native Capacitor iOS project
├── capacitor.config.json   # Capacitor app config
├── vite.config.js          # Vite config (base: './')
├── index.html              # App entry HTML
├── project.md              # This file
├── project_setup.md        # Setup & GitHub build guide
├── GEMINI.md               # AI assistant rules & project conventions
└── README.md               # Quick overview
```

## Release & Compile Policy
- Do **NOT** auto-trigger APK/iOS builds or GitHub releases on push.
- Builds are run on GitHub Actions only when explicitly requested by the user (`workflow_dispatch`).
