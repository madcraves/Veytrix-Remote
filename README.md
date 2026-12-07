# VEYTRIX Remote

**Connect Without Limits.**

VEYTRIX Remote is a consent-first remote support and remote desktop product for individuals, IT support teams, managed service providers (MSPs), and organizations. The initial desktop target is Windows 10/11 x64, with macOS and Linux considered for later releases.

> **Current status: early development.** The repository contains a Flutter desktop UI, minimal Rust native library, Windows x64 CI foundation, locally persisted public device ID, optional text-based AI Support Copilot, and an early Fastify/PostgreSQL control-plane API. Account registration/login, personal workspaces, short-lived bearer tokens, organization listing and role-gated device enrollment/listing have been added. This is not yet a functional remote-access client: screen streaming, remote input, signalling, file transfer, relay services, billing and web dashboard are not implemented. Database-backed integration/security acceptance and packaged runtime FFI/clean-machine launch still require verification.

## Product and business direction

VEYTRIX is being designed for **Pakistan and international markets from day one** with two deployment options:
- **Managed cloud SaaS:** VEYTRIX operates the platform; customers manage users, technicians, devices, sessions, and subscriptions through a web dashboard.
- **Self-hosted enterprise:** organizations operate the same versioned platform in their own cloud or data centre under a signed enterprise entitlement.

The subscription model is hybrid: server-side entitlements combine technician seats, managed devices, and concurrent sessions. Pricing, plan limits, payment providers, regional availability, and enterprise contract terms are configuration/commercial decisions and are not yet live.

Read the [SaaS platform architecture](docs/architecture/saas-platform.md), [deployment models](docs/architecture/deployment-models.md), and [architecture decision records](docs/decisions/README.md).

## Product principles

- Remote sessions must be authenticated and explicitly authorized.
- Attended sessions require clear, informed consent from the person at the remote device.
- Unattended access, if enabled in a future release, must require deliberate enrollment, strong authentication, visible status, and revocation controls.
- No covert access, consent bypass, stealth persistence, or hidden monitoring.
- Security, privacy, accessibility, and reliability are release blockers, not optional enhancements.

## Technology direction

- **Desktop UI:** Flutter / Dart.
- **Native core:** Rust, exposed through a narrow C ABI and Dart FFI boundary in the initial skeleton.
- **Backend API:** TypeScript/Node.js with Fastify; the initial control-plane scaffold and identity/device API slice are implemented, with integration and production hardening pending.
- **Durable data:** PostgreSQL schema and connection pool are implemented for initial identity/device records; Redis and S3-compatible object storage remain planned.
- **Real-time transport (planned):** WebRTC with authenticated signalling and TURN relay fallback.
- **Deployment (planned):** managed regional cloud SaaS and the same versioned services packaged for self-hosted enterprise.

The architecture remains a proposal until each component is implemented and validated. See [Architecture](docs/architecture/overview.md), [SaaS architecture](docs/architecture/saas-platform.md), and [Phase 1 notes](docs/roadmap/phase-1.md).

## AI Support Copilot

The desktop client includes an optional AI Support Copilot foundation with configurable OpenAI-compatible HTTPS chat-completions providers. Users supply their own endpoint, model, and API key; the key is stored through the platform secure-storage plugin. The copilot can explain errors and provide guided troubleshooting, but it cannot authorize sessions or perform remote actions.

Live session telemetry, adaptive stream tuning, knowledge-base retrieval, session summaries, and a production backend proxy remain future capabilities. The current client does not yet have real remote-session or network telemetry. See [AI Copilot security and roadmap](docs/architecture/ai-support-copilot.md).

## Product pillars and autonomous AI direction

VEYTRIX combines secure remote access, AI support intelligence, and IT/fleet management. The long-term AI ambition is policy-controlled autonomy: read-only analysis and allowlisted low-risk diagnostics may run within approved policy; sensitive actions require explicit approval; destructive, credential-related, security-disabling, and arbitrary-command actions are denied to the AI agent by default.

These are product goals, not claims about the current build. See the [Advanced Product Feature Catalogue](docs/product/feature-catalogue.md), [AI autonomy architecture](docs/architecture/ai-support-copilot.md), and [delivery roadmap](docs/roadmap/README.md) for current evidence and release gates.

## Development

- [Windows development setup](docs/development/windows-build.md)
- Rust core: `cd native/veytrix_core && cargo test`
- Flutter: `flutter pub get`, `flutter analyze`, `flutter test`

GitHub Actions validates the Rust crate and Flutter source on pushes and pull requests. Check the latest workflow run before treating a build as verified.

## Repository map

- `lib/` — Flutter application source
- `native/veytrix_core/` — Rust native library
- `test/` — Flutter widget tests
- `docs/architecture/` — system, SaaS, and deployment design
- `docs/decisions/` — architecture decision records
- `docs/product/` — product feature catalogue
- `docs/security/` — threat model and security requirements
- `docs/roadmap/` — phases and release gates
- `.github/workflows/` — CI validation

## Contributing and security

Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Report suspected vulnerabilities privately using [SECURITY.md](SECURITY.md).

## License

No open-source license has been selected yet. Unless and until a license is added, all rights are reserved by the copyright holder.
