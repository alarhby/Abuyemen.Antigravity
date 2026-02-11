# Android APK Build Instructions

## Current Status

The Android native project has been successfully generated using `npx expo prebuild --platform android`. The Android project structure is ready at `/app/android/`.

An Android bundle has been successfully exported using `npx expo export --platform android` and is available in the `/app/dist/` directory.

## Build Issue

Building the APK using Gradle (`./gradlew assembleRelease` or `./gradlew assembleDebug`) requires downloading dependencies from Google's Maven repository (dl.google.com or maven.google.com). In the current build environment, access to these Google domains is blocked, preventing the build from completing.

## Recommended Alternatives

### Option 1: Build Locally (Recommended)
Build the APK on your local machine where network access is available:

```bash
cd app/android
./gradlew assembleRelease
```

The APK will be generated at:
```
app/android/app/build/outputs/apk/release/app-release.apk
```

### Option 2: Use Expo Application Services (EAS Build)
EAS Build is Expo's cloud build service that handles all the dependencies:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to your Expo account
eas login

# Configure EAS Build
eas build:configure

# Build for Android
eas build --platform android --profile preview
```

The preview profile in `eas.json` is already configured to build an APK (`buildType: "apk"`).

### Option 3: GitHub Actions Workflow
Create a GitHub Actions workflow that builds the APK in an environment with proper network access:

```yaml
name: Build Android APK

on:
  workflow_dispatch:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - uses: actions/setup-java@v3
        with:
          distribution: 'temurin'
          java-version: '17'
      
      - name: Install dependencies
        working-directory: ./app
        run: npm install
      
      - name: Prebuild Android
        working-directory: ./app
        run: npx expo prebuild --platform android
      
      - name: Build APK
        working-directory: ./app/android
        run: ./gradlew assembleRelease
      
      - name: Upload APK
        uses: actions/upload-artifact@v3
        with:
          name: app-release.apk
          path: app/android/app/build/outputs/apk/release/app-release.apk
```

## Project Configuration

The Android project is configured as follows:
- **Package Name**: `com.abuyemen.app`
- **Version Code**: 1
- **Version Name**: "1.0.0"  
- **Min SDK**: Defined in `gradle.properties`
- **Target SDK**: Defined in `gradle.properties`
- **Build Type**: Debug keystore (for development)

**⚠️ Important**: For production releases, you need to generate and configure your own keystore file. See [React Native documentation](https://reactnative.dev/docs/signed-apk-android) for details.

## Files Modified/Created

1. **Android native project**: Generated at `app/android/`
2. **Build configuration fixes**: Updated repository URLs in:
   - `app/android/build.gradle`
   - Node modules Gradle plugin files (to attempt maven.google.com)
3. **Gradle init script**: Created at `~/.gradle/init.gradle` to override repositories
4. **Android bundle**: Exported to `app/dist/`

## Next Steps

Choose one of the recommended alternatives above based on your workflow preferences. The local build or EAS Build are the most straightforward options.
