# VEYTRIX Remote Roadmap

**Direction:** all-in-one remote access + AI support intelligence + IT/fleet management.
**Markets:** Pakistan and worldwide. **Commercial model:** hybrid technician seats + managed devices + concurrent sessions. **Deployment:** managed SaaS + self-hosted enterprise.

Statuses are evidence-based: Planned = not implemented; Implemented = code exists for stated scope; Tested = relevant tests passed; Production-ready = security, privacy, operations and release gates passed.

## Current baseline — early development

- Flutter desktop UI and minimal Rust native library exist.
- Windows x64 CI foundation has recorded successful build checks; packaged runtime FFI and clean-machine launch remain unverified.
- Optional AI Copilot is text-only; no live telemetry, retrieval or remote actions.
- Fastify control-plane scaffold has health/readiness/root endpoints. PostgreSQL, Redis, authentication, tenancy, devices, sessions, billing and signalling are not integrated.
- A pure AI action-policy evaluator is being added; it is not an executor and is not connected to a remote endpoint.

## Phase 0 — Foundation and governance

Repository conventions, architecture, threat model, ADRs, security reporting, pinned toolchains, CI, dependency audit, feature status ledger and release evidence.

**Status:** foundation and SaaS architecture documentation committed; backend CI has a recorded successful run. Validate latest workflows before release claims.

## Phase 1 — Desktop/native foundation

Flutter Windows shell, Rust C ABI boundary, redacted logging, local public device ID and optional AI Copilot. Verify packaged runtime FFI and clean Windows installation.

**Status:** foundation implemented; recorded Windows build checks passed; packaged runtime acceptance pending.

## Phase 2 — Identity, organizations and authorization

**Partially implemented (early development):** PostgreSQL schema for users, organizations, memberships and devices; account registration/login with scrypt password hashing; short-lived HMAC-signed bearer tokens; authenticated profile and organization listing; role-gated device enrollment with one-time device credentials; tenant-scoped device listing. Unit tests cover password hashing, token signature/expiry and API readiness. These endpoints still require successful latest CI and database-backed integration testing.

**Still planned:** email verification, password reset, refresh-token rotation/revocation, MFA/passkeys, rate limiting, formal session management, device credential authentication/rotation, audit events, row-level security and comprehensive cross-tenant negative tests; then attended consent, authenticated signalling and short-lived session capabilities.

**Exit gate:** negative tests reject unauthenticated, cross-tenant, expired, replayed and unauthorized requests; consent/revocation verified on two devices.

## Phase 3 — Functional Windows remote access

Screen capture, encoding, encrypted streaming, authorized keyboard/mouse, multi-monitor, visible session state, pause and emergency stop.

**Exit gate:** real two-computer session passes functional, performance and security acceptance.

## Phase 4 — Connectivity and collaboration

WebRTC direct path, authenticated TURN fallback, recovery, secure file transfer, permission-gated clipboard/chat, remote reboot approval, session handover and diagnostics.

**Exit gate:** direct and relayed end-to-end tests; transfer integrity and permission boundaries verified.

## Phase 5 — SaaS control plane and business model

PostgreSQL migrations, Redis coordination, tenant-scoped repositories, real readiness checks, users, organizations, memberships, devices, sessions and append-only audit events. Add hybrid entitlements, race-safe concurrency reservations, usage metering, provider-neutral billing, verified webhooks and customer/technician dashboard.

**Exit gate:** tenant isolation, entitlement, concurrency, webhook forgery/replay, restore and audit tests pass.

## Phase 6 — Production deployment foundation

Docker Compose, self-hosted bundles, managed cloud operations, DNS/TLS, TURN regions, backups, monitoring, signed enterprise license, upgrade/rollback, runbooks, signed images and SBOM.

**Exit gate:** clean install, upgrade, rollback, backup/restore and deployment acceptance pass.

## Phase 7 — Commercial release engineering

Signed Windows installer, secure updates, documentation, support processes, privacy notices, terms, incident response and clean-machine acceptance.

**Exit gate:** all core remote-access, SaaS, security, recovery and operational release gates pass.

## Phase 8 — Live support operations

Live session monitoring, event timeline, technician notes, customer-visible permissions, opt-in recording, reports, annotations, audio, multi-session controls, fleet inventory and health.

**Exit gate:** consent, access controls, privacy retention and resource/performance tests pass.

## Phase 9 — AI Support Intelligence

Telemetry-backed diagnostics, Windows event-log explanation from approved bundles, knowledge retrieval with citations, session recaps, ticket drafts, adaptive quality recommendations and organization AI controls.

**Exit gate:** approved data only; prompt-injection, data-exfiltration, tool authorization and audit tests pass.

## Phase 10 — Policy-controlled autonomous operations

Typed action registry, risk classification, explicit allowlists, read-only and low-risk policy-approved automation, human approval for sensitive operations, deny-by-default destructive/unrestricted actions, preconditions, timeout, cancellation, rollback and post-action verification.

**Exit gate:** adversarial tests prove AI cannot grant consent, expand scopes, bypass policy, execute arbitrary commands or continue after revocation.

## Phase 11 — Enterprise and MSP operations

SSO, enforced MFA, RBAC, separation of duties, approval workflows, ticketing, SLA, customer portal, fleet management, compliance exports, APIs, webhooks and integrations.

**Exit gate:** tenant isolation, least privilege, audit integrity, policy enforcement and disaster recovery pass.

## Phase 12 — Ecosystem expansion

macOS/Linux clients, mobile companion, browser attended support, service-desk/identity/asset integrations, developer SDK and integration marketplace.

**Exit gate:** each platform/integration passes independent security, privacy and compatibility reviews.

## Release rule

No commercial release until authentication, tenant isolation, explicit consent, encrypted transport, functional screen/input, file transfer, relay fallback, server-side entitlements, verified billing, signed installer, backups/restore, monitoring and end-to-end tests are verified. Covert access, consent bypass, stealth persistence and hidden monitoring remain out of scope.
