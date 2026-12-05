# VEYTRIX Remote — SaaS Platform Architecture

**Status:** Architecture baseline approved for implementation planning  
**Product decisions:** Pakistan + worldwide; hybrid subscription; cloud SaaS + optional self-hosted enterprise  
**Current implementation status:** Design only. The repository does not yet contain a production backend, account system, billing service, signalling service, or remote-session transport.

## 1. Product and deployment goals

VEYTRIX will be one product with two supported operating models:

1. **Managed cloud SaaS:** VEYTRIX operates the control plane and shared regional infrastructure. Customers create an account, create an organization, invite technicians, register devices, subscribe, and manage sessions through the web dashboard and desktop client.
2. **Self-hosted enterprise:** The customer operates the same versioned platform services in its own cloud or data centre. VEYTRIX supplies signed releases and an enterprise entitlement. The customer controls infrastructure, data residency, backups, and operational access.

Both modes must use the same public API contracts, authorization model, database migrations, entitlement evaluator, and release artifacts. Deployment-specific behavior belongs in configuration/adapters, not customer-specific forks.

## 2. Logical architecture

| Layer | Components | Responsibility |
|---|---|---|
| User experience | Windows desktop client; web customer/admin dashboard; later technician web console | Sign-in, device management, consent, session controls, organization and subscription management |
| Edge | TLS ingress, WAF/rate limits, API gateway | TLS termination, request limits, routing, abuse protection |
| Application control plane | Modular API, identity adapter, organization/RBAC, device registry, session authorization, entitlement/billing, audit | Durable business rules and authorization |
| Realtime coordination | WebSocket signalling, presence, short-lived session coordination | Negotiation metadata only; never silently authorizes target access |
| Connectivity | WebRTC peer transport, STUN, TURN relay | Encrypted screen/data transport; direct path where possible, relay fallback |
| Data | PostgreSQL, Redis, S3-compatible object storage | Durable records, ephemeral state/rate limits, approved artifacts |
| Operations | Metrics, traces, redacted logs, alerting, backups, key management | Reliability, security monitoring, recovery |

### Initial backend shape

Start with a **modular monolith API** and separately deployable realtime signalling and TURN services. Keep modules separated in code and database ownership boundaries; split into independently scaled services only when measured load or team ownership justifies it.

Initial recommended implementation stack:
- API and web-facing backend: TypeScript on Node.js using Fastify, schema-validated REST endpoints, and WebSocket support.
- Durable data: PostgreSQL with versioned migrations.
- Ephemeral coordination, rate limits, and presence: Redis.
- Object storage: S3-compatible storage, with tenant-scoped keys and short-lived signed URLs.
- Remote connectivity: WebRTC with STUN/TURN; operate coturn or a managed TURN provider behind a provider-neutral configuration.
- Desktop client remains Flutter + Rust. It talks to versioned HTTPS/WebSocket APIs and does not contain payment-provider secrets.

This is a starting stack decision, not a claim that these services are implemented.

## 3. Tenant and identity model

Core ownership hierarchy:

`User → Organization membership → Organization → Devices / Sessions / Subscription`

A user may belong to multiple organizations and has a separate role in each. A personal workspace is represented as an organization with a single owner, not as a special authorization bypass.

Initial entities:
- `users`: stable user identity and account status.
- `organizations`: tenant boundary, plan and policy settings.
- `memberships`: user, organization, role, status, invitation metadata.
- `devices`: organization, public device ID, display name, platform, enrollment and revocation state, last-seen timestamp.
- `device_credentials`: public-key identity and credential rotation/revocation metadata; private keys stay on the device.
- `sessions`: organization, initiating user/device, target device, state, requested/granted permissions, expiry and termination metadata.
- `session_events`: append-only security-relevant lifecycle and permission events.
- `subscriptions`, `plans`, `entitlements`, `usage_periods`, `usage_events`: commercial state and metering.
- `audit_events`: administrative and security events with actor, tenant, action, target, timestamp and correlation ID.

### Tenant isolation requirements

- Every tenant-owned row has a non-null `organization_id`; no implicit global tenant.
- Derive organization scope from the authenticated principal and verified membership, never trust a client-supplied tenant ID alone.
- Enforce tenant scope in service authorization and PostgreSQL row-level security where practical; use separate least-privilege database roles for migrations and runtime.
- Composite foreign keys should prevent linking a record to a parent in another organization.
- Cache keys, object paths, websocket topics, exports, audit queries, and background jobs must include tenant scope.
- Cross-tenant negative integration tests are release blockers.
- Platform support access is separate, time-limited, approved, and audited. Staff access must not be a hidden tenant bypass.

## 4. Hybrid entitlement and subscription model

A subscription is an entitlement contract for an organization. It combines three independent dimensions:

1. **Technician seats:** named active users allowed to initiate/manage support sessions.
2. **Managed devices:** enrolled devices covered by the organization.
3. **Concurrent sessions:** maximum simultaneous active sessions.

The effective allowance is computed server-side from the active plan, paid add-ons, trial, and any approved enterprise contract. The desktop UI may display limits but cannot grant entitlements.

### Metering rules

- Seat usage counts active billable technician memberships; pending invitations do not consume a seat until accepted (policy can be changed per contract).
- Managed-device usage counts enrolled, non-revoked devices assigned to the organization.
- Concurrency is enforced atomically when a session transitions to authorized/active; stale sessions expire and release capacity.
- Define whether target-only endpoints consume a device allowance separately from technician endpoints; default is every enrolled managed endpoint counts once.
- Usage events are append-only and idempotent. Period summaries are reproducible from events.
- Plan downgrade must not silently delete users/devices. Put the organization into a documented over-limit state and block new usage that exceeds limits while allowing administrators to remediate.
- Grace periods and payment-failure behavior are explicit policy, not hard-coded client behavior.

### Commercial plan configuration

Do not hard-code plan names or prices in the desktop app. Store versioned plan definitions and entitlements server-side. Initial product tiers can be Free, Solo, Pro, Team, Business, and Enterprise, but actual limits, regional prices, trials, taxes, and add-ons remain commercial configuration to be finalized after cost and market testing.

## 5. Billing and payment abstraction

Create a provider-neutral billing interface with adapters for:
- Checkout/session creation.
- Customer and subscription synchronization.
- Webhook signature verification and idempotent event processing.
- Subscription lifecycle (trial, active, past due, paused, canceled, expired).
- Refund/credit and invoice references where supported.
- Reconciliation and support diagnostics.

Payment provider is not an identity provider and never directly grants application access. Verified provider events update internal billing state; the entitlement service then computes access. Never trust browser redirects as proof of payment.

Design for international currencies and tax handling. Pakistan and global checkout availability, settlement currencies, payout eligibility, tax obligations, and merchant-of-record terms must be validated before enabling a provider in production. Keep provider credentials only in server-side secret storage. Self-hosted enterprise licensing must not depend on a live consumer checkout flow.

## 6. Session authorization and realtime flow

1. User authenticates and selects an organization.
2. API verifies membership, role, device ownership, organization policy, subscription entitlement, and rate limits.
3. Initiator requests a session with explicit permission scopes and an expiry.
4. Target device receives a signed, short-lived request and displays requester identity, organization, purpose, and requested permissions.
5. Target user accepts or rejects locally. Attended consent is mandatory.
6. Authorization service issues a one-session, short-lived capability bound to both device identities, the session ID, permission scopes, and expiry.
7. Signalling exchanges only the negotiation data needed to establish WebRTC. Signalling cannot broaden permissions or create consent.
8. Target-side native core enforces permissions for screen capture, input, clipboard, files, and other privileged actions.
9. Either participant can revoke/end the session; revocation invalidates the capability and stops privileged operations.
10. Minimal lifecycle metadata is recorded under the organization's retention policy.

Unattended access, if introduced, is a distinct target-side enrollment with strong authentication, visible status, restricted policy, and revocation. It is not implied by subscription or previous consent.

## 7. Cloud SaaS topology

- Start with one production control plane and a region-aware deployment strategy; choose initial region based on legal, latency, and operational assessment.
- Keep tenant data logically isolated from day one. Introduce dedicated database/storage deployments for customers requiring stronger isolation.
- Store media only when a separately consented feature requires it; normal remote sessions should not be recorded by default.
- Use regional TURN capacity and monitor relay bandwidth as a major variable cost.
- Maintain tested backups, point-in-time recovery, restore drills, incident response, and tenant data export/deletion workflows.
- Separate production, staging, and development accounts, credentials, networks, and data.

## 8. Self-hosted enterprise topology

Ship the same signed, versioned container images and migrations used by the managed service. Provide a supported deployment bundle (initially Docker Compose for evaluation; Kubernetes/Helm when operationally justified) containing:
- API/control plane.
- Signalling service.
- PostgreSQL and Redis dependencies or documented customer-managed equivalents.
- S3-compatible storage integration.
- TURN configuration and network requirements.
- Metrics/logging integration and backup/restore jobs.

Enterprise activation uses a signed license document with product edition, organization binding, feature entitlements, expiry/renewal metadata, and a verifiable signature. The private signing key remains in VEYTRIX-controlled secure infrastructure; deployments receive only the public verification key. Define an offline renewal/grace process so customer operations do not fail solely because a license check endpoint is temporarily unavailable. Do not include customer secrets or private keys in license files.

Self-hosted deployments own their infrastructure security, patch cadence, backups, and data residency. VEYTRIX support access is disabled by default and requires explicit customer enablement, expiry, and audit.

## 9. Security, privacy, and compliance baseline

- TLS for all service links; secure cookie/session handling for web dashboard; short-lived scoped tokens for devices.
- MFA support, secure account recovery, rate limits, abuse detection, and credential revocation.
- Device identity based on cryptographic keys; public device ID is a locator, not an authenticator.
- Encrypt sensitive data at rest; use managed key storage and rotation.
- No secrets, screen frames, keystrokes, clipboard payloads, or file contents in logs.
- Audit security and administrative actions; define tamper-evidence and retention.
- Provide data export, deletion, retention controls, privacy disclosures, and incident response.
- Complete jurisdiction-specific privacy, consumer, tax, and data-transfer review before launch. This architecture is not legal advice or a compliance certification.

## 10. Observability and cost controls

Track tenant-scoped counts and aggregate metrics for API latency/errors, active devices, session setup success, direct-vs-relay ratio, TURN GB, concurrent sessions, reconnects, storage, and billing webhook lag. Avoid collecting content data. Set quotas and alerts for relay bandwidth, storage, AI usage, and abuse.

## 11. Delivery sequence

1. SaaS domain model, API conventions, threat model, and ADRs.
2. Backend scaffold, database migrations, health/readiness, configuration and CI.
3. Authentication, organization membership, RBAC, invitations and tenant isolation.
4. Device enrollment and cryptographic identity.
5. Session request, consent, authorization capabilities and signalling.
6. Entitlement evaluator and usage metering (initially test fixtures; later billing adapter).
7. Web dashboard and customer self-service.
8. Payment-provider adapter after Pakistan/global commercial eligibility is validated.
9. Self-hosted packaging, signed enterprise license verification, backup/restore.
10. Production hardening, independent security review, two-device end-to-end testing.

## 12. Non-negotiable release gates

No commercial SaaS release until tenant isolation, authentication, consent, device identity, encrypted transport, server-side entitlements, verified billing webhooks, audit, backups/restore, monitoring, abuse controls, and real two-device end-to-end tests pass. No covert access, consent bypass, stealth persistence, or hidden monitoring.
