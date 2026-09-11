#!/usr/bin/env sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
cd "$ROOT_DIR"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "error: pnpm is required to build the Android APK" >&2
  exit 1
fi

if ! command -v cargo >/dev/null 2>&1; then
  echo "error: Rust/Cargo is required to build the Android APK" >&2
  echo "Install Rust and the Android targets required by Tauri." >&2
  exit 1
fi

if [ -z "${ANDROID_HOME:-}" ] && [ -z "${ANDROID_SDK_ROOT:-}" ]; then
  echo "error: ANDROID_HOME or ANDROID_SDK_ROOT must point to an Android SDK" >&2
  exit 1
fi

if [ ! -d src-tauri/gen/android ]; then
  echo "Initializing Tauri Android project..."
  pnpm android:init
fi

echo "Building Strudel Android APK..."
pnpm android:build

cat <<'EOF'

Android APK build finished.
Check APK outputs under:
  src-tauri/gen/android/app/build/outputs/apk/
EOF
