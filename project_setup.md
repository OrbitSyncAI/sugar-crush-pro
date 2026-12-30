# Sugar Crush Pro — Setup & Build Guide

## 1. Local Development Setup
```bash
npm install
npm run dev
```
Open the shown local URL (default `http://localhost:5174`) in your browser or mobile device on the same Wi-Fi.

## 2. Production Web Build & Capacitor Sync
```bash
npm run build
npx cap sync
```
This compiles the web bundle into `dist/` and copies it into both `android/` and `ios/`.

## 3. Android APK Build (GitHub Actions — Manual Only)
This repo includes `.github/workflows/build-android.yml` configured with **`workflow_dispatch`**.
1. Push your latest code to GitHub (`main` branch).
2. Go to **GitHub → Actions → Build Android APK**.
3. Click **Run workflow** (only when you want to compile).
4. Once finished, download `app-debug.apk` from the workflow **Artifacts** section.

### Optional Local Android Build
Requires Android Studio + JDK 21:
```bash
npx cap open android
```

## 4. iOS Build (GitHub Actions — Manual Only)
This repo includes `.github/workflows/build-ios.yml` configured with **`workflow_dispatch`** (runs on `macos-latest`).
1. Go to **GitHub → Actions → Build iOS App**.
2. Click **Run workflow**.
3. It builds the iOS simulator archive to verify compilation cleanly.

### Optional Local iOS Build
Requires macOS + Xcode:
```bash
npx cap open ios
```

## 5. Versioning Checklist
Before any release build requested by the user:
- Update `version` in `package.json`.
- Update `versionCode` & `versionName` in `android/app/build.gradle`.
- Update `MARKETING_VERSION` in `ios/App/App.xcodeproj` if releasing to App Store.
