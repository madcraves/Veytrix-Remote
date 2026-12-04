# Windows development setup

This is the initial application skeleton. It is not yet a remote-access client.

## Required tools

Install and verify:
- Flutter stable SDK with Windows desktop support enabled.
- Dart SDK supplied by the selected Flutter SDK.
- Visual Studio 2022 with Desktop development with C++ workload and Windows SDK.
- Rust stable toolchain with the MSVC target.
- Git.

The exact supported versions will be pinned after a clean Windows build is performed and recorded.

## Generate the Windows runner

From the repository root, after installing Flutter:

```powershell
flutter config --enable-windows-desktop
flutter create --platforms=windows .
```

Review generated files before committing them. Do not overwrite the Dart or Rust source files in this repository.

## Build the Rust native library

From the repository root:

```powershell
cd native/veytrix_core
cargo test
cargo build --release
```

Copy the resulting `veytrix_core.dll` from `target/release` into the Flutter Windows runner's executable output directory as part of the eventual packaging step. The DLL must be present beside the application executable at runtime.

## Run Flutter checks

From the repository root:

```powershell
flutter pub get
flutter analyze
flutter test
flutter run -d windows
```

The app currently shows a disabled connection form. Do not enable connection actions until device identity, authentication, target-side consent, authorization, and secure transport are implemented and tested.
