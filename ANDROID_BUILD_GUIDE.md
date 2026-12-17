# SKYBOUND — Android Packaging & Controls Guide

## Environment Note on APK Generation
This workspace runs in a Linux Node.js / Web container without Java JDK, Gradle, or the Android SDK installed, so a signed/debug `.apk` binary cannot be compiled directly inside this container.

Instead, **SKYBOUND** is delivered in two immediately usable mobile formats:
1. **Installable Android Fullscreen PWA**: Open the app URL in Chrome on Android and tap **Install on Android / Device** (or browser menu -> *Install app*) for a fullscreen, offline-capable home-screen Android app.
2. **Capacitor Android Project Ready (`capacitor.config.ts`)**: Follow the commands below on any machine with Android Studio / Android SDK to generate a native `app-debug.apk`.

## Build Native Android APK (via Capacitor)
```bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
The output APK will be at:
`android/app/build/outputs/apk/debug/app-debug.apk`

## Controls
- **Touch (Android)**:
  - **Left Virtual Joystick**: Move explorer in any direction relative to camera.
  - **Right Screen Touch Drag**: Orbit and tilt the 3D camera.
  - **Jump Button (bottom-right)**: Jump across ledges and sky bridges.
  - **Action Button (bottom-right)**: Context-sensitive — chop trees, mine rocks, harvest crystals, open treasure chests, talk to NPCs, upgrade structures, or unlock new island bridges.
- **Desktop / Keyboard**:
  - `W A S D` / Arrow Keys: Move
  - `Q` / `R` or Drag Right Side: Rotate camera
  - `Space`: Jump
  - `E` / `Enter`: Interact / Gather
  - `Esc`: Pause Menu
