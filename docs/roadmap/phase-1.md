# Phase 1 — Desktop and native-core skeleton

**Status:** Initial source scaffold committed; Windows runner generation and clean-machine validation remain outstanding.

## Delivered in this increment

- Flutter Material 3 desktop UI source with VEYTRIX branding.
- Explicitly disabled connection action to avoid implying remote access is functional.
- Rust `cdylib` crate with version and health exports only.
- Dart FFI probe for the Rust DLL, with graceful fallback when it is absent.
- Initial Flutter widget test and Rust unit tests.
- Cargo lockfile and CI jobs for Rust and Flutter source validation.
- Windows setup/build instructions.

## Remaining acceptance gates

- Generate and review the Windows runner using the documented Flutter SDK.
- Build Rust for the Windows MSVC target and package the DLL beside the executable.
- Run `cargo test --locked`, `cargo fmt --check`, and `cargo clippy` in CI.
- Run `flutter pub get`, `flutter analyze`, and `flutter test` in CI.
- Run `flutter build windows` on a clean Windows environment.
- Verify Dart FFI can load and call both exports from the packaged app.
- Record exact toolchain versions and build artifacts.

## Explicitly not implemented

Remote screen capture, screen encoding/streaming, mouse or keyboard input, device identity, authentication, signalling, WebRTC, TURN, file transfer, clipboard, chat, account services, licensing, unattended access, and update delivery.
