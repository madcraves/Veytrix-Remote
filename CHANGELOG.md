# Changelog

## Unreleased

- Added an optional AI Support Copilot with configurable OpenAI-compatible HTTPS chat API.
- Added OS secure-storage integration for user-supplied provider credentials.
- Added guided troubleshooting prompts and AI safety boundaries; no AI action can grant or execute remote access.


All notable project changes will be documented here.

No functional software release has been made. Entries describe source scaffolding and repository work only.

## Unreleased — 2026-12-04

- Added Flutter Material 3 desktop UI source with a deliberately disabled connection action.
- Added a minimal Rust native library with version and health exports.
- Added a narrow Dart FFI probe for the native library.
- Added initial Flutter widget and Rust unit tests.
- Added Windows development setup instructions and Phase 1 acceptance notes.
- Added CI jobs for Rust formatting/tests/Clippy and Flutter analysis/widget tests.
- Added a Cargo lockfile for reproducible native-core dependency resolution.
- Added a Windows x64 CI build that generates the Flutter runner, compiles and bundles the Rust DLL, and uploads a build artifact.
- Fixed compact-window layout overflow by making the foundation screen scrollable and its footer responsive.
- Added a cryptographically random, locally persisted public device ID; this ID is not an authentication credential.
- Expanded Flutter tests to cover device-ID persistence and compact-window layout.
