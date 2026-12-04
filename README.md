# VEYTRIX Remote

**Connect Without Limits.**

VEYTRIX Remote is a planned, consent-first remote support and remote desktop product. The initial target is Windows 10/11 x64, with macOS and Linux considered for later releases.

> **Current status: Phase 1 — Windows build pipeline operational; core features remain under development.** The repository contains a Flutter UI, a minimal Rust native library, a CI-generated Windows x64 build, and a locally persisted public device ID. This is not yet a functional remote-access client: the Windows runner is generated during CI rather than committed, and authentication, signalling, screen streaming, remote input, file transfer, and relay services are not implemented.

## Product principles

- Remote sessions must be authenticated and explicitly authorized.
- Attended sessions require clear, informed consent from the person at the remote device.
- Unattended access, if enabled in a future release, must require deliberate enrollment, strong authentication, visible status, and revocation controls.
- No covert access, consent bypass, stealth persistence, or hidden monitoring.
- Security and reliability are release blockers, not optional enhancements.

## Technology direction

- **Desktop UI:** Flutter / Dart.
- **Native core:** Rust, exposed through a narrow C ABI and Dart FFI boundary in the initial skeleton.
- **Real-time transport (planned):** WebRTC with authenticated signalling and TURN relay fallback.
- **Backend (planned):** PostgreSQL-backed account, device, session, entitlement, and administrative services.

The architecture remains a proposal until components are implemented and validated. See [Architecture](docs/architecture/overview.md), [ADR 0001](docs/decisions/0001-proposed-stack.md), [ADR 0002](docs/decisions/0002-device-identity-and-authentication.md), and [Phase 1 notes](docs/roadmap/phase-1.md).

## AI Support Copilot

The desktop client now includes an optional AI Support Copilot with configurable
OpenAI-compatible HTTPS chat-completions providers. Users supply their own endpoint,
model, and API key; the key is stored through the platform secure-storage plugin.
The copilot can explain errors and provide guided troubleshooting, but it cannot
authorize sessions or perform remote actions.

**Important:** live session telemetry, adaptive stream tuning, knowledge-base retrieval,
session summaries, and a production backend proxy are future capabilities. The current
client does not yet have real remote-session or network telemetry. See
[AI Copilot security and roadmap](docs/architecture/ai-support-copilot.md).

## Development

- [Windows development setup](docs/development/windows-build.md)
- Rust core: `cd native/veytrix_core && cargo test`
- Flutter: `flutter pub get`, `flutter analyze`, `flutter test`

GitHub Actions validates the Rust crate and Flutter source on pushes and pull requests. A passing CI run is required before marking the scaffold verified.

## Repository map

- `lib/` — Flutter application source
- `native/veytrix_core/` — Rust native library
- `test/` — Flutter widget tests
- `docs/architecture/` — system design and trust boundaries
- `docs/decisions/` — architecture decision records
- `docs/security/` — threat model and security requirements
- `docs/roadmap/` — phases and release gates
- `.github/workflows/` — CI validation

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Report suspected vulnerabilities privately using [SECURITY.md](SECURITY.md).

## License

No open-source license has been selected yet. Unless and until a license is added, all rights are reserved by the copyright holder.
