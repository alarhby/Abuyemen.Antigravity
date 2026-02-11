#!/bin/bash
set -e

# List of dependencies needed for Android Gradle Plugin 8.5.0
DEPS=(
  "com/android/tools/build/gradle/8.5.0/gradle-8.5.0.pom"
  "com/android/tools/build/gradle/8.5.0/gradle-8.5.0.jar"
  "com/android/tools/build/gradle/8.5.0/gradle-8.5.0.module"
)

# Try different repository URLs
REPOS=(
  "https://maven.google.com"
  "https://dl.google.com/dl/android/maven2"
  "https://jcenter.bintray.com"
)

CACHE_DIR="$HOME/.gradle/caches/modules-2/files-2.1"

for dep in "${DEPS[@]}"; do
  echo "Downloading $dep..."
  for repo in "${REPOS[@]}"; do
    url="$repo/$dep"
    echo "  Trying $url"
    if wget --timeout=5 --tries=1 -q "$url" 2>/dev/null; then
      echo "  Success from $repo"
      break
    fi
  done
done
