# CookNote CLI

CookNote is a local cookbook for students. It ships with 20 English recipes, including Tunisian dishes, plus favorites, a recipe editor, a shopping list and a photo journal.

This version uses the React Native Community CLI template for React Native 0.88.1. Android identifies it as `com.cooknotecli`. You can keep the Expo version installed alongside it. The two apps store separate accounts, photos and settings. Create a local account the first time you open the CLI app.

## Develop on an Android phone

Use Node 22, JDK 17 and the Android SDK with platform 37, Build Tools 37.0.0, NDK 27.1.12297006 and CMake. Accept the Android SDK licenses. Gradle downloads dependencies on the first build. The following paths match the Linux workstation used for this project.

Enable USB debugging and connect the unlocked phone. Approve the debugging prompt and check that the device appears as `device` in the list below.

```bash
nvm install
nvm use
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export ANDROID_HOME="$HOME/Android/Sdk"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
npm ci
adb devices
adb reverse tcp:8081 tcp:8081
npm run android -- --active-arch-only
```

Run these commands from the CookNoteCLI directory. Stop the Expo Metro server first if it occupies port 8081. The CLI launches Metro for development. If necessary start it in a second terminal with `npm start`. Reload by opening CookNote CLI. Expo Go cannot open this native project.

## Standalone classroom APK

A standalone release includes the JavaScript bundle and all food photos. It works without Metro or network access. To build for a modern ARM64 Android phone and install over USB, use the same environment as above.

```bash
cd android
./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
adb install -r app/build/outputs/apk/release/app-release.apk
```

Omit the architecture flag for a universal build. The classroom APK uses the local Android debug signing key. Distribution through a store requires separate release signing. Keep keystores out of source control.

## Design

- React Navigation supports the guarded root stack, nested stacks inside four tabs, typed screen parameters and the modal QR scanner. The root switches when the persisted session changes.
- Components follow Atomic Design. AppLayout handles keyboard and safe areas, including fixed layouts for virtualized lists.
- The recipe repository validates the bundled JSON and simulates asynchronous reads. Profile can trigger an error every third catalogue request. Tap Shuffle three times to test Retry.
- Zustand stores persist through MMKV. Account IDs separate private data. BootSplash stays visible during hydration. Quick Crypto derives salted PBKDF2 hashes. Authentication is local to this device.
- VisionCamera captures photos and scans recipe identifiers. The system gallery uses React Native Image Picker. Selected photos are copied to the app's document directory for use after restart.
- [Recipe photo credits](assets/CREDITS.md)

## Check the app

```bash
npm run typecheck
npm run lint
npm test
```

Unit tests mock native bindings. On a phone, register, save a favorite, change the serving count and add ingredients to Shopping. Check an item and restart. Create a personal recipe with a gallery image and a journal entry with a camera photo. Check the permission-denied path and the Settings button. Scan the following codes from a second display using Journal → New entry → Scan recipe code.

| Chakchouka | Unknown recipe |
| --- | --- |
| ![Valid](docs/r-001.svg) | ![Unknown](docs/r-999.svg) |

Restart the standalone app in airplane mode and verify the photos persist. Sign in with a second account and verify data isolation. Return to the original account and check statistics and theme.

## iOS

The iOS project requires macOS and Xcode. Install Ruby dependencies with `bundle install`, run `bundle exec pod install` inside ios, then run `npm run ios` from the project directory. Select a signing team in Xcode for a physical device.
