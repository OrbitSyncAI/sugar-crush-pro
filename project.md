# Sugar Crush Pro — Project Architecture & Specification

## Overview
**Sugar Crush Pro** is a full-featured, production-ready Match-3 candy puzzle game created by **Sohel** (Bathuwa Khas, District Raebareli, Uttar Pradesh – 229001, India) for **Android (APK)**, **iOS**, and **Web** using HTML5 Canvas, Vite, and Capacitor 7.

- **Repository (PUBLIC)**: `https://github.com/OrbitSyncAI/sugar-crush-pro`
- **App ID**: `com.sugarcrush.pro`
- **Version**: `v1.0.0`
- **Copyright**: `© 2026–2027 Sohel • All Rights Reserved`

## Completed Features (100%)
1. **1,200 Progressive Levels across 24 Worlds** (`src/levels.js`)
   - Deterministic seeded generator (`mulberry32`) ensuring unique Score, Collect, Jelly (1 & 2 layer), and Frosting obstacles per level, plus Boss levels (`👑`) every 50th level.
2. **Real Match-3 Engine & Classic Rules** (`src/engine.js`)
   - Swipe & tap-to-swap controls, zero initial matches, auto-shuffle, idle hint, Match 4 Striped (H/V), L/T Wrapped Bomb (3×3), Match 5 Color Bomb, all special-to-special combos, cascades, and Sugar Crush bonus finale.
3. **Top 5 Powers + First-Attempt Usage Guide** (`src/main.js`, `src/engine.js`)
   - Hammer, Free Swap, Striped Brush, Wrapped Bomb, and Color Bomb — with live `Owned` pill badges in Shop and first-attempt guide popups.
4. **High-Graphics 3x Retina Canvas Renderer** (`src/renderer.js`)
   - Jewel-toned palette, dual-sheen glossy lighting, rim bounce highlights, idle breathing animation, beams, particles, and screen shake.
5. **Preloader, Mobile Phone Frame & Responsive UI** (`src/styles.css`, `src/main.js`)
   - Animated app-open preloader, sleek centered `412×860` mobile preview frame on desktop, 100% full-screen on Android/iOS, safe-area insets, and narrow-screen (`<=400px`) polish.
6. **Events, Daily Spin Wheel & Economy**
   - New Year 2027 Festival Pack, Weekend Star Rush, Power Surge Drop (permanently locked `CLAIMED` after claiming), Daily Booster Spin (1 free daily + 50 coins extra spins), animated spring toast popups, and Full Lives buy shown only at `0` lives.
7. **Creator Social Promo Ads & Eco-Friendly BGM** (`src/audio.js`)
   - Random YouTube / Instagram / Facebook promo modal (`@msohelkhan001`) gated behind opening the link + 5s timer; soft pentatonic ambient marimba BGM loop with mute toggle.
8. **Persistent Offline Save & In-App Update Checker** (`src/storage.js`, `src/main.js`)
   - `localStorage` (`sugar_crush_pro_save_v1`) keeps progress safe across app restarts & updates (no Reset Progress button).
   - GitHub Releases update checker (`Menu → CHECK FOR UPDATES`).
9. **App Info & Legal Pages**
   - Detailed About, Contact (`+91 9026053036`, `sk9026053036@gmail.com`), Privacy Policy, and Terms of Service.
10. **A4 Print Assets & Real Game Screenshots**
    - `print_assets/` (1 B&W + 2 Color posters/banners)
    - `game_screenshots/` (Home, Events/Spin Wheel, Level 1 Board)
    - `unique_a4_screenshots/` (Worlds Map, Candy Shop, Menu/Visual Guide)
