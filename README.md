# Swipe to delete

A minimalist Android app to clean up your media gallery. Swipe left to permanently delete a photo or video, swipe right to keep it — no hesitation, no folders, no clutter.

## Features

- Swipe left → permanently delete the photo or video from the device
- Swipe right → keep it and move on
- Tap the ✕ / ✓ buttons as an alternative to swiping
- Real-time counter showing deleted, kept, and remaining photos
- Paginated loading — handles galleries of any size without loading everything at once
- Silent background deletion on Android 11+ via the `MANAGE_MEDIA` permission
- **Filter by media type** — choose to review only photos, only videos, or both

## Filter

The filter bar at the top of the screen lets you narrow down what you review:

| Filter | What it shows |
|---|---|
| All | Every photo and video in your gallery |
| Photos | Images only (`image/*`) |
| Videos | Videos only (`video/*`) |

Changing the filter resets the current session and loads a fresh batch from the selected media type.

| Keep | Delete |
|---|---|
| <img src="assets/keep.jpg" width="200"/> | <img src="assets/delete.jpg" width="200"/> |

## Tech Stack

| Layer | Library |
|---|---|
| Framework | [Expo](https://expo.dev) (SDK 54) with [Expo Router](https://expo.github.io/router) |
| Language | TypeScript |
| Gestures | [react-native-gesture-handler](https://docs.swmansion.com/react-native-gesture-handler/) |
| Animations | [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) v4 |
| Media Access | [expo-media-library](https://docs.expo.dev/versions/latest/sdk/media-library/) |
| Images | [expo-image](https://docs.expo.dev/versions/latest/sdk/image/) |

## Project Structure

```
app/
  _layout.tsx               # Root layout — GestureHandlerRootView + StatusBar
  index.tsx                 # Main screen — orchestrates state and renders UI

components/
  PhotoCard.tsx             # Swipeable card with pan gesture, animation, and overlays
  PermissionScreen.tsx      # Reusable permission prompt (photo access / manage media)

hooks/
  usePhotoLibrary.ts        # Loads and paginates photos; handles delete/keep logic
  useManageMediaPermission.ts  # Manages the Android MANAGE_MEDIA permission flow

constants/
  layout.ts                 # Screen dimensions, card size, swipe threshold
```

## Android Permissions

| Permission | Why |
|---|---|
| `READ_MEDIA_IMAGES` | Access photos on Android 13+ |
| `READ_MEDIA_VIDEO` | Access videos on Android 13+ |
| `READ_EXTERNAL_STORAGE` | Access media on Android 12 and below |
| `MANAGE_MEDIA` | Delete media silently without per-item system dialogs (Android 11+) |
| `WRITE_EXTERNAL_STORAGE` | Required by some Expo modules on older Android |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18+
- [Android Studio](https://developer.android.com/studio) with an emulator or a physical device
- Java 17+ (the project uses SDKMAN; see `android/gradle.properties`)

### Install dependencies

```bash
npm install
```

### Run on Android

```bash
npx expo run:android
```

This builds a native debug APK and installs it on your connected device or emulator.

### Start the Metro bundler only (after APK is already installed)

```bash
npx expo start
```

### Build release APK

```bash
cd android && ./gradlew assembleRelease
```

The APK will be at `android/app/build/outputs/apk/release/app-release.apk`.

## First Launch

1. **Grant media access** — the app requests `READ_MEDIA_IMAGES` and `READ_MEDIA_VIDEO` to view your gallery.
2. **Enable Auto-Delete** — the app opens the system *Media management* settings page. Toggle the switch for SwipeClean, then go back to the app. This is a one-time setup that allows silent deletion without a confirmation dialog on every swipe.

## How It Works

### Swipe gesture

`PhotoCard` uses a `Pan` gesture from `react-native-gesture-handler`. The card tracks `translationX` and a dampened `translationY` on the UI thread via Reanimated shared values, giving 60fps movement. When the finger lifts past `SWIPE_THRESHOLD` (35% of screen width), the card animates off-screen; otherwise it springs back to center.

### Thread safety

Animation callbacks run on the UI thread. `scheduleOnRN` (from `react-native-worklets`) schedules `handleDelete`/`handleKeep` back on the JS thread, where async operations (media deletion, state updates) are safe to run.

### Pagination

The hook `usePhotoLibrary` loads 30 photos at a time. When fewer than 5 remain in the current batch, it silently fetches the next page in the background.

## Contributing

Contributions are welcome. Here's how to get started:

1. **Fork** this repository and clone your fork.

2. **Create a branch** for your change:
   ```bash
   git checkout -b feat/your-feature-name
   ```

3. **Make your changes.** A few guidelines:
   - Keep new logic in custom hooks (`hooks/`) rather than in screen files.
   - Keep components in `components/` focused on rendering — no business logic.
   - Shared constants (dimensions, thresholds) belong in `constants/`.
   - Do not add packages without a clear reason — the dependency list is intentionally small.

4. **Test on a physical device** if possible, especially swipe behaviour and deletion.

5. **Open a Pull Request** against the `main` branch with a clear description of what and why.

### Reporting issues

Open a [GitHub Issue](../../issues) with:
- Android version and device model
- Steps to reproduce
- What you expected vs. what happened
- Relevant logs from `adb logcat` if applicable

## License

MIT
