# Phase 1 — Desktop and native-core skeleton

**Status:** Windows x64 build pipeline is operational; local device identity is implemented. Flutter widget-test validation is in progress.

## Delivered in this increment

- Flutter Material 3 desktop UI source with VEYTRIX branding.
- Responsive, scrollable foundation screen with a deliberately disabled Connect action.
- Rust `cdylib` crate with version and health exports only.
- Dart FFI probe for the Rust DLL, with graceful fallback when it is absent.
- Cryptographically random public device ID generated on first launch and persisted in the application data directory.
- Device ID is explicitly an identifier, not an authentication credential or proof of authorization.
- Rust unit tests, Flutter widget tests, and device-identity persistence test.
- Windows GitHub Actions job that generates the Flutter runner, builds the Rust MSVC DLL, builds the Windows app, bundles the DLL, and uploads a ZIP artifact.

## Validation status

- Rust formatting, unit tests, and Clippy: passed in Windows-build pipeline run #20.
- Flutter static analysis: passed in run #20.
- Windows x64 app build and Rust DLL bundling: passed in run #20.
- Flutter widget test: failed in run #20 due to a compact-window layout overflow; the screen and test have since been updated. Latest rerun is pending verification.
- Runtime launch and Dart FFI call from the packaged Windows executable: not yet verified on a real Windows desktop.

## AI Copilot increment

- Optional AI Support Copilot screen with configurable OpenAI-compatible HTTPS endpoint and model.
- API key persisted through the platform secure-storage plugin, with remove-configuration control.
- Chat history within the current screen and guided support prompt suggestions.
- Explicit safety instructions: AI cannot grant access, approve consent, or execute remote actions.
- Provider integration is client-side for development; a server-side proxy is required before a shared commercial deployment.
- Live telemetry, session summaries, adaptive quality, and knowledge retrieval remain future work.

## Remaining acceptance gates

- Confirm the updated Flutter widget and identity persistence tests pass.
- Verify the latest Windows x64 artifact launches on a clean Windows 10/11 machine.
- Verify Dart FFI loads the bundled DLL and calls both exports at runtime.
- Record exact toolchain versions and build artifact checksum.
- Add secure authentication, consent flow, signalling, transport, and session authorization before enabling Connect.

## Explicitly not implemented

Remote screen capture, screen encoding/streaming, mouse or keyboard input, authentication, signalling, WebRTC, TURN, file transfer, clipboard, in-session chat, account services, licensing, unattended access, and update delivery. AI is text-only and has no live device telemetry.
