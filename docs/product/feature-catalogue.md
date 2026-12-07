# VEYTRIX Remote — Product Feature Catalogue

**Direction:** all-in-one remote access, AI support intelligence, and IT/fleet management.
**AI ambition:** policy-controlled autonomous operations.

> **Current baseline:** early development. The repository contains a Flutter desktop shell, minimal Rust native library, Windows CI foundation, optional text-only AI Copilot, and a Fastify control-plane scaffold. The API currently has health/root endpoints only. There is no working remote screen/input transport, production identity, tenant database, billing, live monitoring, fleet management, or autonomous remote executor.

## Status definitions

- **Planned:** documented, not implemented.
- **Implemented:** code exists for the stated scope; this does not imply passing tests or production suitability.
- **Tested:** relevant automated/manual tests passed and evidence is recorded.
- **Production-ready:** security/privacy review, operations, recovery, monitoring, documentation and release acceptance all pass.

Never upgrade a feature's status based on a mockup, roadmap entry or API stub. Describe partial scope precisely.

## Product pillars

1. **Connect:** secure, consent-first remote desktop and attended support.
2. **Intelligence:** diagnostic reasoning, guided support and policy-controlled AI assistance.
3. **Manage:** organizations, technicians, device fleets, audit, policies, subscriptions and self-hosted operations.

## P0 — Trust, identity and usable remote access

- Device identity enrollment, credential rotation and revocation.
- Account authentication, MFA-ready identity, recovery and secure token lifecycle.
- Organization and personal workspaces, memberships and tenant isolation.
- Attended invitation codes with expiry, single use, rate limits and target approval.
- Target-side consent showing operator, organization, purpose, requested scopes and expiry.
- Granular permissions for screen view, keyboard/mouse, clipboard, files, audio, reboot and diagnostics.
- Visible session indicator, pause input, revoke and emergency disconnect.
- Encrypted transport, authenticated signalling and short-lived session capabilities.
- Windows screen capture, encoding, streaming, display selection and authorized input.
- Multi-monitor selection and display-change handling.
- Direct WebRTC connectivity with authenticated TURN fallback.
- Bounded reconnect and clear connection state.
- Secure file transfer with confirmation, cancellation, integrity verification and policy limits.
- Permission-gated clipboard/chat; no silent clipboard collection.
- Accessibility, keyboard navigation, screen-reader labels and scalable UI.

## P1 — Technician productivity and observability

- Live session dashboard: operator, target, consent, permissions, duration and connection health.
- Session timeline: consent, permission changes, transfers, reconnects, notes and end reason.
- Session annotations and shared pointers with visible mode.
- User-approved diagnostics bundle with secret redaction.
- Quality controls for resolution, FPS and bitrate; adaptive recommendations from measured telemetry.
- Remote reboot/reconnect with explicit target authorization.
- Session handover and multi-technician collaboration.
- Multiple simultaneous sessions with resource limits and isolation.
- Opt-in recording with participant notice, encryption, retention and deletion.
- Trusted-device enrollment, expiry, revocation and history.
- One-click attended support and short-lived customer support codes.
- Customer-approved reports and technician workload metrics.

## P2 — AI Support Intelligence

- Context-aware troubleshooting Copilot.
- Telemetry-backed diagnosis of CPU, memory, disk, network, application and OS errors.
- Windows Event Log and crash-report explanation from approved diagnostic bundles.
- Guided plans with preconditions, expected effects and rollback guidance.
- Retrieval from administrator-approved runbooks/manuals with citations.
- Opt-in session recap from approved events and notes; no silent screen/audio transcription.
- Support-ticket drafts for human review.
- Adaptive quality advisor using actual telemetry.
- Organization controls for provider, model, region, retention, budget and feature availability.
- Secret/PII redaction, prompt-injection defenses, untrusted-input isolation and model/tool audit.

## P2 — Policy-controlled autonomous AI

- **Read-only:** explain errors and analyze explicitly supplied diagnostics.
- **Low risk:** collect allowlisted diagnostics only when policy and target consent permit.
- **Sensitive:** application restart, approved temporary-file cleanup or software installation requires policy permission and explicit user approval.
- **Destructive/unrestricted:** deleting user data, changing security controls, disabling protection, arbitrary shell execution, credential access and persistence changes are denied to the autonomous agent by default.
- Every proposal records model/provider, policy version, action class, approval state, session, actor and outcome without logging secrets.
- The target agent re-checks consent and scope immediately before execution.
- Never pass free-form model output to a shell. Use typed, allowlisted operations.

## P3 — Business, fleet and enterprise management

- Organization workspaces, teams, departments and delegated administration.
- RBAC roles: owner, administrator, technician, auditor and end user.
- SSO, MFA enforcement, passkeys and recovery controls.
- Approval workflows and separation of duties.
- Policy engine for session types, time windows, transfers, recording, AI and unattended enrollment.
- Fleet inventory and approved software/hardware summaries.
- Transparent device health, availability and update status.
- Patch/update rings, signed updates, maintenance windows and rollback.
- Ticketing, SLA, customer history and technician assignment.
- Tamper-evident audit chain, retention and compliance exports.
- Scoped API tokens, signed webhooks, replay protection and revocation.
- Hybrid entitlements: technician seats, managed devices and concurrent sessions.
- Provider-neutral billing and verified webhooks.
- Branding, localization and customer portal.

## P4 — Ecosystem and advanced deployment

- Managed SaaS regions and self-hosted/private-cloud enterprise deployment.
- Signed enterprise license with offline grace and customer-controlled support access.
- macOS/Linux host and viewer clients after Windows release gates pass.
- Mobile companion for requests, approvals and notifications.
- Browser-based attended support.
- Service-desk, identity, asset-management and endpoint-security integrations.
- Public developer API, SDK and integration marketplace.
- Regional relay selection and advanced network optimization.

## Cross-cutting quality requirements

Security threat models, least privilege, secure defaults, dependency review and negative tests; privacy disclosure, data minimization and retention/deletion; reliability, bounded retries and recovery; measured performance; accessibility; versioned interfaces, migrations, tests and operator runbooks.

## Current implementation evidence

| Component | Status | Evidence / limitation |
|---|---|---|
| Flutter desktop shell | Implemented | UI foundation; not a functional remote client |
| Rust native library | Implemented | Minimal library; no screen/input transport |
| Windows CI build foundation | Tested (recorded workflow) | Does not prove clean-machine runtime or FFI |
| AI text Copilot foundation | Implemented | Text-only; no live telemetry or actions |
| Fastify control-plane scaffold | Implemented | PostgreSQL-backed registration/login, profile, organization listing and role-gated device enrollment/list endpoints added; integration/security acceptance pending |
| Control-plane CI | Tested | Existing workflow passed tests, typecheck and build |
| AI action policy primitive | Implemented in this change | Pure decision logic; not wired to executor or production policy store |
| Remote sessions, billing, monitoring, fleet management | Planned | Not implemented |

## Delivery rule

Never mark Tested without recorded test evidence. Never mark Production-ready without security/privacy review, operations, recovery, monitoring and release acceptance. UI mockups, docs and API stubs are not functional features.
