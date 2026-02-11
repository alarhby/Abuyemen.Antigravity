# Quick Start: Build Android APK Using GitHub Actions

This guide shows you how to build your Android APK using the included GitHub Actions workflow.

## ⚠️ Important: Merge the PR First!

**The workflow won't appear in Actions tab until you merge this PR to your main branch.**

If you don't see "Build Android APK" in your Actions tab:
1. Merge this pull request to your default branch (main/master)
2. Wait a few seconds for GitHub to process it
3. Refresh the Actions page
4. The workflow will now be visible

📖 See [WORKFLOW_NOT_VISIBLE_FIX.md](./WORKFLOW_NOT_VISIBLE_FIX.md) for detailed troubleshooting.

## Prerequisites

- **This PR must be merged** to your repository's default branch
- GitHub Actions enabled in your repository (it's enabled by default)

## Steps to Build APK

### 1. Navigate to Actions Tab
1. Go to your repository on GitHub
2. Click on the "Actions" tab at the top

### 2. Run the Workflow
1. In the left sidebar, click on "Build Android APK"
2. Click the "Run workflow" button (on the right side)
3. Select the branch you want to build from (likely `main` or `copilot/build-android-apk`)
4. Click the green "Run workflow" button

### 3. Wait for Build to Complete
- The workflow will take approximately 5-10 minutes to complete
- You can watch the progress in real-time by clicking on the running workflow
- Green checkmark ✅ = Success
- Red X ❌ = Failed (check logs for details)

### 4. Download Your APK
Once the build completes successfully:

1. Click on the completed workflow run
2. Scroll down to the "Artifacts" section at the bottom
3. You'll see two downloadable files:
   - **app-release-apk** - Production build (smaller, optimized)
   - **app-debug-apk** - Debug build (larger, for testing)
4. Click on the artifact name to download it
5. Extract the ZIP file to get your APK

### 5. Install APK on Android Device

**Option A: Direct Install**
1. Transfer the APK file to your Android device
2. Open the APK file on your device
3. Allow installation from unknown sources if prompted
4. Follow the installation prompts

**Option B: ADB Install**
```bash
adb install path/to/app-release.apk
```

## Automatic Builds

The workflow is also configured to run automatically when you:
- Push code to the `main` or `master` branch
- Modify files in the `app/` directory

Automatic builds will:
- Build both release and debug APKs
- Upload them as artifacts (available for 30 days)
- Create a GitHub Release with the APKs attached

## Workflow Configuration

The workflow file is located at:
```
.github/workflows/build-android.yml
```

You can customize:
- Which branches trigger automatic builds
- APK artifact retention period
- Release configuration
- Build variants

## Troubleshooting

### Workflow doesn't appear
- Make sure the `.github/workflows/` directory is in your repository
- Check that Actions are enabled: Settings → Actions → General

### Build fails
- Click on the failed workflow run
- Click on the failed job to see detailed logs
- Common issues:
  - Dependencies changed → Update `package-lock.json`
  - Configuration error → Check `app.json` and `eas.json`
  - Build tools version → Update Android SDK versions in workflow

### Can't download artifacts
- Artifacts expire after 30 days (configurable)
- You must be logged into GitHub
- Repository must be accessible to your account

## Build Variants

The workflow builds two variants:

### Release APK (`app-release.apk`)
- **Use for**: Production, distribution, final testing
- **Size**: Smaller (optimized)
- **Debugging**: Disabled
- **Performance**: Optimized
- **Signed with**: Debug keystore (⚠️ Generate production keystore for app stores)

### Debug APK (`app-debug.apk`)
- **Use for**: Development, testing, debugging
- **Size**: Larger (includes debug info)
- **Debugging**: Enabled
- **Performance**: Not optimized
- **Signed with**: Debug keystore

## Next Steps

After successfully building your APK:

1. **Test thoroughly** on multiple devices
2. **Generate production keystore** for release builds
3. **Set up signing** in the Android project
4. **Prepare for Play Store**:
   - Update version codes for each release
   - Add app icon and splash screen
   - Write store listing
   - Create screenshots

## Advanced: Building Locally

If you prefer to build locally instead:

```bash
cd app
npm install
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

APK location: `app/android/app/build/outputs/apk/release/app-release.apk`

---

**Quick Summary**: 
1. Go to GitHub Actions tab
2. Click "Build Android APK" → "Run workflow"
3. Wait 5-10 minutes
4. Download APK from Artifacts
5. Install on Android device ✅
