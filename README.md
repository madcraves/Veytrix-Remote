# VEYTRIX Remote

**Connect Without Limits.**

VEYTRIX Remote is a planned, consent-first remote support and remote desktop product. The initial target is Windows 10/11 x64, with macOS and Linux considered for later releases.

> **Current status: Phase 0 — project foundation.** This repository does not yet contain a functional desktop client, remote screen streaming, remote input, signalling service, or production backend. A roadmap item is not a shipped feature.

## Product principles

- Remote sessions must be authenticated and explicitly authorized.
- Attended sessions require clear, informed consent from the person at the remote device.
- Unattended access, if enabled in a future release, must require deliberate enrollment, strong authentication, visible status, and revocation controls.
- No covert access, consent bypass, stealth persistence, or hidden monitoring.
- Security and reliability are release blockers, not optional enhancements.

## Intended architecture

- **Desktop application:** Flutter for the cross-platform user interface.
- **Native core:** Rust for security-sensitive platform integration, session orchestration, and performance-critical operations.
- **Real-time transport:** WebRTC-based media/data transport, with authenticated signalling and TURN relay fallback.
- **Backend:** PostgreSQL-backed account, device, session, entitlement, and administrative services.
- **Security:** TLS-protected service connections, authenticated device identity, OS-backed secret storage, least-privilege permissions, and independently reviewed cryptographic design.

The architecture is a proposal until implementation decisions are recorded and validated. See [Architecture](docs/architecture/overview.md) and [ADR 0001](docs/decisions/0001-proposed-stack.md).

## Roadmap

See [the delivery roadmap](docs/roadmap/README.md). Work is accepted only when its implementation and verification criteria pass.

## Repository map

- `docs/architecture/` — system design and trust boundaries
- `docs/decisions/` — architecture decision records
- `docs/security/` — threat model and security requirements
- `docs/roadmap/` — phases and release gates
- `.github/workflows/` — repository validation

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Report suspected vulnerabilities privately using [SECURITY.md](SECURITY.md).

## License

No open-source license has been selected yet. Unless and until a license is added, all rights are reserved by the copyright holder.
