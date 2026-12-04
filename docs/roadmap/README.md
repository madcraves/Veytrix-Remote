# VEYTRIX Remote Roadmap

**Product:** VEYTRIX Remote  
**Tagline:** Connect Without Limits.

This roadmap defines delivery gates. A phase is complete only when its acceptance criteria are implemented and verified; planned work must not be described as shipped functionality.

## Phase 0 — Project foundation
- Establish repository conventions, architecture, threat model, contribution guidance, and security reporting.
- Select and pin supported toolchain versions.
- Add CI checks for formatting, linting, tests, and dependency auditing.

**Status:** Foundation documents and initial CI are committed. CI execution still needs confirmation.

## Phase 1 — Desktop and native-core skeleton
- Create the Flutter desktop application shell for Windows 10/11 x64.
- Create the Rust core crate and a narrowly scoped, typed Flutter/Rust bridge.
- Add structured logging with secrets and personal data redacted.

**Status:** Initial Flutter UI and minimal Rust C ABI library are committed. The generated Windows runner, packaged DLL integration, and clean Windows build are still outstanding.

**Exit criteria:** clean build on a documented Windows environment; unit tests pass; UI and Rust core communicate through the defined bridge.

## Phase 2 — Identity, authentication, and session authorization
- Implement device identity and authenticated signalling.
- Define attended consent, explicit unattended-access enrollment, revocation, and visible session state.
- Add rate limiting, replay protection, and secure credential storage.

**Exit criteria:** negative tests prove unauthenticated, expired, replayed, and unauthorized session attempts are rejected.

## Phase 3 — Remote screen and input
- Implement encrypted screen transport and user-authorized keyboard/mouse input.
- Add multi-monitor selection and session permission controls.
- Measure latency, frame rate, recovery, and resource usage.

**Exit criteria:** a real session between two separate Windows computers passes documented functional and security tests.

## Phase 4 — Collaboration and connectivity
- Add file transfer, clipboard, and session chat with explicit permissions.
- Implement direct connectivity and TURN relay fallback.
- Test interrupted networks, reconnects, and large transfers.

**Exit criteria:** end-to-end tests pass over direct and relayed connections; transfer integrity and permission boundaries are verified.

## Phase 5 — Backend, administration, and licensing
- Implement PostgreSQL-backed account/device/session services and administrative controls.
- Add Free, Pro, and Business entitlements only after server-side enforcement is tested.
- Add audit events, retention rules, and operational monitoring.

**Exit criteria:** authorization and billing entitlements are enforced server-side and covered by integration tests.

## Phase 6 — Release engineering
- Produce signed Windows installer and portable builds.
- Add secure update verification, release automation, SBOM, and vulnerability review.
- Publish installation, deployment, recovery, and support documentation.

**Exit criteria:** clean-machine installation, update, rollback/recovery, and two-computer acceptance tests pass.

## Release gate
No commercial release until authentication, consent, encrypted transport, screen streaming, authorized input, file transfer, relay fallback, installer, documentation, and end-to-end tests have all been verified. Covert access, consent bypass, and stealth persistence are out of scope.
