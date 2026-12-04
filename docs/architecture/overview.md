# VEYTRIX Remote — Architecture Overview

**Status:** Proposed; implementation has not started.  
**Initial platform target:** Windows 10/11 x64.

This document describes the intended system boundaries. It is not evidence that any component currently exists or works.

## 1. Goals and non-goals

### Goals
- Establish authenticated, user-authorized remote support sessions.
- Stream a remote display and accept only explicitly permitted input.
- Support file transfer, clipboard, chat, and multiple displays behind independent permission controls.
- Work across common NAT/firewall configurations using direct connectivity where possible and TURN relay fallback where needed.
- Provide auditable account, device, session, and entitlement management.

### Non-goals
- Hidden or covert remote access.
- Bypassing the remote user's consent or operating-system security prompts.
- Keylogging, credential harvesting, stealth persistence, or disabling security software.
- Treating a successful network connection as authorization to view or control a device.

## 2. Logical components

| Component | Proposed responsibility |
|---|---|
| Flutter desktop UI | Connection workflow, device list, consent/status indicators, session controls, settings, accessibility |
| Rust native core | Typed command boundary, platform capture/input adapters, session state machine, permission enforcement, secure local operations |
| Signalling service | Authenticated session negotiation, presence, short-lived connection metadata; no authority to silently grant device access |
| WebRTC transport | Encrypted real-time media and data channels; ICE connectivity checks |
| TURN service | Relays encrypted WebRTC traffic when direct peer connectivity fails |
| Backend API | Accounts, device registration, authorization policy, licensing, audit events, administration |
| PostgreSQL | Durable relational records with migrations, backups, and least-privilege database roles |

The Flutter/Rust boundary must use typed messages, explicit error handling, and a narrow allow-list of operations. UI visibility alone is never a security boundary; authorization must be enforced in the native core and, where applicable, by the backend.

## 3. Session lifecycle

1. The initiating user authenticates to the service.
2. The target device is identified using a registered device identity.
3. The target evaluates the request against its local policy.
4. For attended support, the person at the target device sees who is requesting access, what permissions are requested, and clear Accept/Reject controls.
5. The target grants a scoped, time-bounded session capability only after approval.
6. Peers establish a WebRTC connection using authenticated signalling and ICE; TURN is used when direct connectivity cannot be established.
7. Screen, input, clipboard, file transfer, and chat permissions are independently enforced.
8. Either participant can end the session. Revocation stops further privileged operations.
9. Minimal audit metadata is recorded according to a documented retention policy.

Unattended access is a separate opt-in feature and must not be inferred from a previous attended session. It requires explicit enrollment on the target, strong authentication, clear persistent status, scoped permissions, and a reliable revocation path.

## 4. Trust boundaries

- **Local UI ↔ Rust core:** Treat UI input as untrusted. Validate every command and permission in the core.
- **Client ↔ signalling/API:** Require TLS, authenticated clients, authorization checks, request limits, and replay-resistant session tokens.
- **Peer ↔ peer:** Authenticate device/session identity and use WebRTC's DTLS-SRTP protection. Document exactly which metadata remains visible to signalling and relay infrastructure.
- **Client ↔ operating system:** Request only necessary OS permissions. Respect platform consent and security boundaries.
- **Service ↔ database:** Use private networking where possible, TLS, separate least-privilege roles, migrations, backups, and secret rotation.

WebRTC transport encryption is not automatically equivalent to a complete product-level end-to-end identity design. The final protocol must bind the authenticated device identities and session authorization to the peer connection and undergo independent review.

## 5. Security and privacy requirements

- Use established, maintained cryptographic libraries and protocols; do not invent cryptography.
- Store credentials and private keys in Windows Credential Manager/DPAPI or the appropriate platform secure store, never in plaintext configuration.
- Keep secrets, screen contents, clipboard contents, and transferred file contents out of logs and telemetry.
- Use short-lived, scoped authorization tokens; protect against replay and downgrade.
- Apply rate limits and abuse controls to authentication, device registration, and session creation.
- Require explicit permission for remote input, clipboard, and file transfer.
- Make active sessions and their permissions visible at the target device.
- Sign release artifacts and verify update signatures before installation.

## 6. Reliability and performance

Measure startup time, connection establishment, input latency, frame rate, CPU/GPU use, memory, bandwidth, reconnect behavior, and transfer integrity. Define target service levels only after representative hardware and network testing. Direct and TURN-relayed paths must both be tested.

## 7. Observability

Use structured, privacy-minimized logs with correlation IDs. Never log passwords, access tokens, private keys, screen frames, keystrokes, clipboard payloads, or file contents. Define retention and user disclosure before collecting diagnostics.

## 8. Decisions still required

- Exact Flutter, Rust, compiler, and dependency versions.
- Flutter/Rust bridge technology and supported Windows APIs.
- Signalling/API implementation and deployment topology.
- WebRTC implementation/library and TURN provider/operations model.
- Device identity enrollment, key rotation, recovery, and account recovery protocol.
- Data residency, retention, privacy notice, and incident response process.
- Commercial licensing, update distribution, code signing, and support model.

Record material decisions as ADRs under `docs/decisions/`. Do not claim production readiness until the release gates in the roadmap pass.
