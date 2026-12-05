# VEYTRIX Remote — Architecture Overview

**Status:** Proposed architecture; implementation remains early-stage.  
**Initial desktop target:** Windows 10/11 x64.  
**Commercial direction:** Pakistan + worldwide; hybrid subscription; managed cloud SaaS + optional self-hosted enterprise.

This document describes system boundaries. It is not evidence that any planned backend, account, billing, signalling, or remote-session component currently exists.

## 1. Goals and non-goals

### Goals
- Establish authenticated, user-authorized remote support sessions.
- Stream a remote display and accept only explicitly permitted input.
- Support file transfer, clipboard, chat, and multiple displays behind independent permission controls.
- Work across common NAT/firewall configurations using direct connectivity where possible and TURN relay fallback where needed.
- Provide auditable account, device, session, organization, subscription, entitlement, and administrative management.
- Offer one platform in managed cloud SaaS and self-hosted enterprise deployments.

### Non-goals
- Hidden or covert remote access.
- Bypassing the remote user's consent or operating-system security prompts.
- Keylogging, credential harvesting, stealth persistence, or disabling security software.
- Treating a successful network connection or paid subscription as authorization to view/control a device.

## 2. Logical components

| Component | Responsibility |
|---|---|
| Flutter desktop UI | Sign-in, device list, consent/status indicators, session controls, settings, accessibility |
| Rust native core | Typed command boundary, platform capture/input adapters, session state machine, permission enforcement, secure local operations |
| Web customer dashboard | Account, organization, team, device, subscription, usage, and administration workflows |
| API/control plane | Identity integration, tenant/RBAC, device registry, session authorization, entitlements, billing adapters, audit |
| Signalling service | Authenticated session negotiation, presence, short-lived connection metadata; no authority to silently grant access |
| WebRTC transport | Encrypted real-time media and data channels; ICE connectivity checks |
| TURN service | Relays encrypted WebRTC traffic when direct peer connectivity fails |
| PostgreSQL | Durable tenant, account, device, session, audit, and commercial records |
| Redis | Ephemeral presence, coordination, rate limits, and short-lived state |
| S3-compatible storage | Explicitly approved artifacts; tenant-scoped paths and short-lived access |

The initial API is planned as a modular monolith (TypeScript/Node.js + Fastify). Signalling and TURN are separately deployable. See [SaaS platform architecture](saas-platform.md) for the complete domain and deployment design.

## 3. Deployment models

- **Managed SaaS:** VEYTRIX operates the regional control plane and infrastructure with tenant isolation, monitoring, backups, and subscription management.
- **Self-hosted enterprise:** customers operate the same versioned service images and migrations in their own cloud/data centre under a signed enterprise entitlement.

Both models share API contracts, authorization rules, database migrations, and entitlement evaluation. See [deployment models](deployment-models.md).

## 4. Session lifecycle

1. The initiating user authenticates and selects an organization.
2. The backend verifies membership, role, device ownership, policy, subscription entitlement, and rate limits.
3. The initiator requests a session with explicit permission scopes and an expiry.
4. The target device displays requester identity, organization, purpose, and requested permissions.
5. For attended support, the person at the target device accepts or rejects locally.
6. The authorization service issues a short-lived capability bound to both device identities, the session ID, permission scopes, and expiry.
7. Authenticated signalling exchanges connection negotiation data; it cannot broaden permissions or create consent.
8. Peers establish WebRTC connectivity using direct ICE where possible and TURN relay fallback otherwise.
9. Target-side native code enforces screen, input, clipboard, file, and other permissions independently.
10. Either participant can revoke/end the session; privileged operations stop and minimal audit metadata is recorded.

Unattended access is a separate opt-in enrollment with strong authentication, visible status, scoped policy, and revocation. It is not inferred from a previous attended session.

## 5. Trust boundaries

- **Local UI ↔ Rust core:** Treat UI input as untrusted. Validate every command and permission in the core.
- **Client ↔ API/signalling:** Require TLS, authenticated clients, tenant-scoped authorization, request limits, and replay-resistant session tokens.
- **Peer ↔ peer:** Authenticate device/session identity and use WebRTC's DTLS-SRTP protection. Bind authenticated identity and authorization to the peer connection.
- **Service ↔ database/cache/storage:** Use private networking where possible, TLS, tenant scope, least-privilege roles, secret rotation, and tested backups.
- **Platform staff ↔ customer tenant:** Support access is separate, time-limited, approved, and audited; no hidden tenant bypass.

WebRTC transport encryption is not automatically a complete product-level end-to-end identity design. The final protocol must bind authenticated device identities and session authorization to the peer connection and undergo independent review.

## 6. Security and privacy requirements

- Use established, maintained cryptographic libraries and protocols; do not invent cryptography.
- Store credentials and private keys in OS secure storage; never in plaintext configuration.
- Keep secrets, screen contents, clipboard contents, and transferred file contents out of logs and telemetry.
- Use short-lived, scoped authorization tokens; protect against replay and downgrade.
- Apply rate limits and abuse controls to authentication, device registration, invitations, and session creation.
- Require explicit permission for remote input, clipboard, and file transfer.
- Make active sessions and permissions visible at the target device.
- Sign release artifacts and verify update signatures before installation.
- Enforce tenant scope in application services, database access, caches, jobs, exports, and object storage.

## 7. Reliability and operations

Measure startup time, connection establishment, input latency, frame rate, CPU/GPU use, memory, bandwidth, reconnect behavior, transfer integrity, API availability, and direct-vs-relay ratio. Define service levels only after representative testing. Maintain tested backups, restore drills, incident response, and data export/deletion workflows.

Use structured, privacy-minimized logs with correlation IDs. Never log passwords, access tokens, private keys, screen frames, keystrokes, clipboard payloads, or file contents.

## 8. Architecture decisions

The initial SaaS and deployment decision is recorded in [ADR-0001](../decisions/ADR-0001-saas-platform-and-deployment.md). Further decisions covering API contracts, device identity, session capabilities, payment providers, data residency, and release operations will be recorded as ADRs before implementation depends on them.

## 9. Release gates

No commercial release until authentication, tenant isolation, consent, encrypted transport, screen streaming, authorized input, file transfer, TURN fallback, server-side entitlements, verified billing webhooks, audit, backups/restore, monitoring, signed releases, documentation, and two-device end-to-end tests pass.
