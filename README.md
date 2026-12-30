# CookNote

CookNote is an offline cookbook for students on a budget. Browse 20 Tunisian and international recipes, adjust portions, build a shopping list and keep a photo journal of the dishes you cook.

This repository contains **two independent implementations of the same app**. Choose one folder to get started.

- **[CookNote/](./CookNote/)** uses Expo. Choose it to preview the app on your phone by scanning a QR code with Expo Go.
- **[CookNoteCLI/](./CookNoteCLI/)** uses React Native Community CLI. Choose it to work directly with the Android and iOS projects or build a standalone Android APK without Expo.

## How the versions differ

The Expo folder supports two ways to run the app. Expo Go is the quickest preview. An Expo development build includes the same native storage and camera libraries used by the CLI version.

| | CookNote · Expo Go | CookNote · Expo development build | CookNoteCLI · React Native CLI |
|---|---|---|---|
| Start on Android | Scan the terminal QR in Expo Go | Install the CookNote development app, then connect to Metro | Build and install over USB |
| Navigation | Expo Router | Expo Router | React Navigation |
| Local storage | AsyncStorage | MMKV | MMKV |
| Photos and recipe QR scanning | Expo Camera | VisionCamera | VisionCamera |
| Gallery and files | Expo ImagePicker and FileSystem | Expo ImagePicker and FileSystem | React Native Image Picker and React Native FS |
| Native project files | Provided by Expo Go | Generated from Expo configuration | Included in `android/` and `ios/` |

Both versions use React Native 0.88.1, strict TypeScript and Zustand. Each folder has its own source code, dependencies, lockfile and tests. Changes in one folder do not automatically update the other.

**Data stays on the device.** The Expo and CLI apps can coexist on Android. Accounts, favorites, personal recipes, shopping lists and journal photos are separate for each installation. There is no backend or account synchronization.

## Quick start on Android

Start from the repository root and follow **one** of the options below. Both projects pin Node.js 22.23.5 in `.nvmrc`. The commands use nvm and npm.

### Option 1 · Preview with Expo Go

Install Expo Go with SDK 58 support. Connect your phone and computer to the same Wi-Fi network.

```bash
cd CookNote
nvm install
npm ci
npm start
```

Scan the terminal QR code in Expo Go. The address should start with `exp://`. An `exp+cooknote://` link opens the custom development app instead. See the [Expo guide](./CookNote/README.md) for the native development build.

### Option 2 · Run with React Native CLI

Install JDK 17 and the Android SDK, set `ANDROID_HOME` to your SDK directory and add its `platform-tools` directory to your PATH. Enable USB debugging on your phone, connect it by USB and approve the authorization prompt.

```bash
cd CookNoteCLI
nvm install
npm ci
adb devices
adb reverse tcp:8081 tcp:8081
npm run android -- --active-arch-only
```

Check that `adb devices` lists your phone as `device`. If Gradle cannot find the SDK, set `sdk.dir` in `CookNoteCLI/android/local.properties` to the absolute SDK path on your machine. Keep that file local.

See the [CLI guide](./CookNoteCLI/README.md) for Linux setup, standalone APK builds and iOS instructions.

> Both development servers use port 8081 by default. Stop the first server with Ctrl+C before switching versions.

## Try the same workflow in both apps

1. Create a local account and search for a recipe by ingredient.
2. Change the serving count and add the ingredients to Shopping. Check off an item.
3. Open **Journal → New entry → Scan recipe code** and scan the [Chakchouka test code](./CookNoteCLI/docs/r-001.svg) from another screen. This QR selects a recipe inside the app.
4. Add a photo, rating and note. Restart the app to check that the entry and shopping list were saved.

## Development checks

Run these commands inside the folder you are working on.

```bash
npm run typecheck
npm run lint
npm test
```
