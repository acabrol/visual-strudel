# @strudel/tauri

Rust source files for building native desktop apps using Tauri

## Usage

Install [Rust](https://rustup.rs/) on your system.

From the project root:

- install Strudel dependencies

```js
pnpm i
```

- to run Strudel for development

```js
pnpm tauri dev
```

- to build the binary and installer/bundle

```js
pnpm tauri build
```

The binary and installer can be found in the 'src-tauri/target/release/bundle' directory

## Android APK

Android builds use Tauri 2 mobile support around the existing Astro output in `website/dist`.

Install the Android SDK/NDK and Rust Android targets on a supported desktop build host, then run:

```sh
pnpm android:init
pnpm android:build
```

The APK output is written under:

```text
src-tauri/gen/android/app/build/outputs/apk/
```

Use `pnpm android:dev` for device development and `pnpm android:build:aab` when preparing an Android App Bundle for store distribution.
