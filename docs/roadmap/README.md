# VEYTRIX Remote Roadmap

**Product:** VEYTRIX Remote  
**Tagline:** Connect Without Limits.

This roadmap defines delivery gates. A phase is complete only when its acceptance criteria are implemented and verified; planned work must not be described as shipped functionality.

## Phase 0 — Project foundation

- Establish repository conventions, architecture, threat model, contribution guidance, and security reporting.
- Select and pin supported toolchain versions.
- Add CI checks for formatting, linting, tests, and dependency auditing.

**Status:** Foundation documents and initial CI are committed. CI execution and the latest widget-test rerun still require confirmation.

## Phase 1 — Desktop and native-core skeleton

- Create the Flutter desktop application shell for Windows 10/11 x64.
- Create the Rust core crate and a narrowly scoped, typed Flutter/Rust bridge.
- Add structured logging with secrets and personal data redacted.
- Persist a public device identifier without treating it as an authentication credential.
- Add optional AI Copilot foundation with secure provider-key storage.

**Status:** Flutter UI, minimal Rust C ABI library, local device ID, and initial AI Copilot are present. Windows x64 build pipeline has passed its recorded build checks; packaged runtime FFI and clean-machine launch still need verification. See [Phase 1 notes](phase-1.md).

**Exit criteria:** clean build on a documented Windows environment; tests pass; UI and Rust core communicate through the defined bridge; packaged app launches on a clean Windows machine.

## Phase 2 — Identity, authentication, and session authorization

- Implement device identity and authenticated signalling.
- Define attended consent, explicit unattended-access enrollment, revocation, and visible session state.
- Add rate limiting, replay protection, multi-factor options, and secure credential storage.
- Add short-lived, single-use support invitations.

**Exit criteria:** negative tests prove unauthenticated, expired, replayed, and unauthorized session attempts are rejected; consent and revocation are verified on two devices.

## Phase 3 — Remote screen and input

- Implement encrypted screen transport and user-authorized keyboard/mouse input.
- Add multi-monitor selection and session permission controls.
- Measure latency, frame rate, recovery, CPU, memory, and bandwidth.
- Add pause-input and emergency-disconnect controls.

**Exit criteria:** a real session between two separate Windows computers passes documented functional, performance, and security tests.

## Phase 4 — Collaboration and connectivity

- Add secure file transfer, permission-gated clipboard, and in-session chat.
- Implement direct connectivity and TURN relay fallback.
- Add reconnect after network interruption and transfer integrity verification.
- Add remote reboot/reconnect only with explicit target-side authorization.

**Exit criteria:** end-to-end tests pass over direct and relayed connections; transfer integrity, permission boundaries, and recovery are verified.

## Phase 5 — Backend, administration, and licensing

- Implement PostgreSQL-backed account/device/session services and administrative controls.
- Add organization workspaces, device groups, roles, and audit events.
- Add Free, Pro, and Business entitlements only after server-side enforcement is tested.
- Add retention policies, operational monitoring, and scoped API credentials.

**Exit criteria:** authorization and billing entitlements are enforced server-side and covered by integration tests; audit and revocation paths are verified.

## Phase 6 — Release engineering

- Produce signed Windows installer and portable builds.
- Add secure update verification, release automation, SBOM, and vulnerability review.
- Publish installation, deployment, recovery, and support documentation.
- Complete clean-machine installation, update, rollback, and two-computer acceptance testing.

**Exit criteria:** release artifacts are signed and verifiable; installation, update, recovery, and acceptance tests pass.

## Phase 7 — Advanced support experience

- Add session notes/timeline, diagnostics bundle, connection-quality dashboard, annotations, and optional audio.
- Add opt-in recording only after consent, encryption, retention, and deletion controls are implemented.
- Add trusted-device management and multiple simultaneous sessions with resource limits.
- Improve accessibility, localization, and keyboard-first workflows.

**Exit criteria:** every feature has permission-specific tests, privacy review, resource/performance measurements, and user-facing documentation.

## Phase 8 — AI support intelligence

- Add telemetry-backed diagnostics explanations and bounded adaptive-quality recommendations.
- Add approved knowledge-base retrieval with citations and source controls.
- Add opt-in session recaps and support-ticket drafts for human review.
- Add organization-level AI provider, privacy, and retention controls.

**Exit criteria:** AI uses only explicitly approved data; prompt-injection and data-exfiltration tests pass; AI cannot grant access or execute privileged actions.

## Phase 9 — Enterprise and MSP operations

- Add SSO, MFA enforcement, role-based access, approval workflows, and policy engine.
- Add fleet health, staged update rings, compliance/audit exports, and signed webhooks.
- Add organization branding and delegated administration.
- Consider private-cloud/on-premises deployment after operational security review.

**Exit criteria:** tenant isolation, least privilege, policy enforcement, audit integrity, and disaster recovery are tested.

## Phase 10 — Ecosystem expansion

- Evaluate macOS and Linux host/viewer support after Windows release gates pass.
- Consider mobile companion apps for receiving requests, approvals, and notifications.
- Evaluate browser-based attended support and service-desk integrations.
- Add scoped APIs/connectors with rate limits, signatures, and revocation.

**Exit criteria:** each platform or integration passes its own security, privacy, compatibility, and supportability review.

## Product feature catalogue

See the [Advanced Product Feature Catalogue](../product/feature-catalogue.md) for the expanded P0–P4 feature list and cross-cutting quality requirements.

## Release gate

No commercial release until authentication, consent, encrypted transport, screen streaming, authorized input, file transfer, relay fallback, installer, documentation, and end-to-end tests have all been verified. Covert access, consent bypass, stealth persistence, and hidden monitoring are out of scope.
