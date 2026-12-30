# Sugar Crush Pro — Setup & Build Guide

## Local Development
```bash
npm install
npm run dev
```
Live URL: `http://localhost:5174/` (automatically framed as a mobile phone on desktop viewports).

## Production Web Build & Capacitor Sync
```bash
npm run build
npx cap sync
```

## GitHub Actions Builds (Manual `workflow_dispatch` Only)
- **Android APK**: `.github/workflows/build-android.yml`
  - Download compiled APK from **GitHub → Actions → Build Android APK → Artifacts (`sugar-crush-pro-debug-apk`)**.
- **iOS Simulator Build**: `.github/workflows/build-ios.yml`
  - Runs on `macos-latest` and verifies Xcode compilation cleanly.

## In-App Update Flow
When publishing a new version, create a **GitHub Release** with a new tag (e.g., `v1.1.0`). The app's `Menu → CHECK FOR UPDATES` button checks `https://api.github.com/repos/OrbitSyncAI/sugar-crush-pro/releases/latest` and displays the new version alongside the installed version.
