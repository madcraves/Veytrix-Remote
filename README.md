# VEYTRIX Remote

**Connect Without Limits.**

VEYTRIX Remote is a planned, consent-first remote support and remote desktop product. The initial target is Windows 10/11 x64, with macOS and Linux considered for later releases.

> **Current status: early development, Phase 1.** The repository contains a Flutter desktop UI, a minimal Rust native library, a Windows x64 CI build pipeline, a locally persisted public device ID, and an optional text-based AI Support Copilot. This is not yet a functional remote-access client: authentication, signalling, screen streaming, remote input, file transfer, and relay services are not implemented. Packaged runtime FFI and clean-machine launch still require verification.

## Product principles

- Remote sessions must be authenticated and explicitly authorized.
- Attended sessions require clear, informed consent from the person at the remote device.
- Unattended access, if enabled in a future release, must require deliberate enrollment, strong authentication, visible status, and revocation controls.
- No covert access, consent bypass, stealth persistence, or hidden monitoring.
- Security, privacy, accessibility, and reliability are release blockers, not optional enhancements.

## Technology direction

- **Desktop UI:** Flutter / Dart.
- **Native core:** Rust, exposed through a narrow C ABI and Dart FFI boundary in the initial skeleton.
- **Real-time transport (planned):** WebRTC with authenticated signalling and TURN relay fallback.
- **Backend (planned):** PostgreSQL-backed account, device, session, entitlement, and administrative services.

The architecture remains a proposal until components are implemented and validated. See [Architecture](docs/architecture/overview.md), [ADRs](docs/decisions/), and [Phase 1 notes](docs/roadmap/phase-1.md).

## AI Support Copilot

The desktop client includes an optional AI Support Copilot foundation with configurable OpenAI-compatible HTTPS chat-completions providers. Users supply their own endpoint, model, and API key; the key is stored through the platform secure-storage plugin. The copilot can explain errors and provide guided troubleshooting, but it cannot authorize sessions or perform remote actions.

Live session telemetry, adaptive stream tuning, knowledge-base retrieval, session summaries, and a production backend proxy remain future capabilities. The current client does not yet have real remote-session or network telemetry. See [AI Copilot security and roadmap](docs/architecture/ai-support-copilot.md).

## Planned advanced features

VEYTRIX is intended to grow into a full support platform with device groups, granular session permissions, multi-monitor control, resilient reconnects, secure file transfer, permission-gated clipboard/chat, remote reboot with approval, diagnostics, opt-in recording, session timelines, AI-assisted troubleshooting, team roles, SSO/MFA, audit exports, fleet management, signed updates, and future platform integrations.

These are planned capabilities, not claims about the current build. The detailed [Advanced Product Feature Catalogue](docs/product/feature-catalogue.md) and [delivery roadmap](docs/roadmap/README.md) define priorities and acceptance gates.

## Development

- [Windows development setup](docs/development/windows-build.md)
- Rust core: `cd native/veytrix_core && cargo test`
- Flutter: `flutter pub get`, `flutter analyze`, `flutter test`

GitHub Actions validates the Rust crate and Flutter source on pushes and pull requests. Check the latest workflow run before treating a build as verified.

## Repository map

- `lib/` — Flutter application source
- `native/veytrix_core/` — Rust native library
- `test/` — Flutter widget tests
- `docs/architecture/` — system design and trust boundaries
- `docs/decisions/` — architecture decision records
- `docs/product/` — product feature catalogue
- `docs/security/` — threat model and security requirements
- `docs/roadmap/` — phases and release gates
- `.github/workflows/` — CI validation

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Report suspected vulnerabilities privately using [SECURITY.md](SECURITY.md).

## License

No open-source license has been selected yet. Unless and until a license is added, all rights are reserved by the copyright holder.
