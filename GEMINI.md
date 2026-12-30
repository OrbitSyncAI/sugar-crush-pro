# GEMINI.md — Sugar Crush Pro Project Rules

## Project Identity
- **Name**: Sugar Crush Pro
- **Repo**: `https://github.com/OrbitSyncAI/sugar-crush-pro`
- **Stack**: Vite 6 + Vanilla ES Modules + HTML5 Canvas + Web Audio API + Capacitor 7 (Android & iOS)

## Strict Rules
1. **No Auto-Compile / No Auto-Release**:
   - GitHub Actions workflows (`.github/workflows/build-android.yml` and `build-ios.yml`) MUST remain **`workflow_dispatch` only** (never trigger on `push` unless the user explicitly asks).
   - Never run a GitHub build or create a GitHub release until the user explicitly requests it.
2. **Real Features Only (No Demos)**:
   - Every mechanic, level, booster, save state, timer, and sound effect must be real and functional offline.
   - Keep `vite.config.js` using `base: './'` so Capacitor WebView loads assets cleanly on Android and iOS.
3. **Code Organization**:
   - Game logic lives in `src/engine.js` (zero DOM dependency).
   - Rendering lives in `src/renderer.js` (high-DPI Canvas).
   - Level definitions live in `src/levels.js`.
   - Audio SFX live in `src/audio.js` (Web Audio synthesizer).
   - Persistence lives in `src/storage.js` (`localStorage`).
   - UI screens and input wiring live in `src/main.js` and `src/styles.css`.
4. **Documentation**:
   - Whenever major features or build configs change, update `project.md` and `project_setup.md`.
