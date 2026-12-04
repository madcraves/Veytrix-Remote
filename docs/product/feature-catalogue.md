# VEYTRIX Remote — Product Feature Catalogue

This catalogue records product improvements beyond the minimum remote desktop workflow. Items are proposals until implemented, tested, documented, and released. Priorities are delivery guidance, not promises or current capabilities.

## Product direction

Build a secure, polished remote support platform for individuals, IT support teams, managed service providers (MSPs), and larger organizations. Keep the desktop client fast and approachable while allowing administrators to manage fleets, policies, and support operations.

## P0 — Core experience and trust

These capabilities are prerequisites for a dependable first commercial release.

- **Device directory:** searchable device list, friendly names, tags, groups, last-seen state, and owner.
- **Session consent screen:** show requesting operator, organization, requested permissions, purpose, and session duration before acceptance.
- **Granular session permissions:** independently allow or deny screen viewing, keyboard/mouse control, clipboard, file transfer, audio, and reboot actions.
- **Session safety controls:** prominent active-session indicator, pause input, revoke access, disconnect, and emergency stop.
- **Multi-monitor support:** enumerate displays, select one or all, switch during a session, and handle display changes safely.
- **Connection resilience:** reconnect after network changes, clear connection-state messaging, and bounded retry/backoff.
- **Secure file transfer:** explicit source/destination confirmation, progress, cancel, integrity verification, and transfer-size policy.
- **Clipboard and chat:** permission-gated text sharing and in-session messaging; never silently sync clipboard contents.
- **Accessibility and usability:** keyboard navigation, screen-reader labels, scalable UI, high-contrast states, and localization-ready strings.

## P1 — Advanced support tools

- **Remote reboot and reconnect:** user-visible, permission-gated restart with a clear reconnect workflow; no hidden persistence.
- **Session annotations:** draw/highlight on the shared screen with a visible annotation mode and clear control.
- **Session notes and timeline:** operator notes, consent events, permission changes, transfers, reconnects, and session end reason.
- **Opt-in session recording:** clear recording indicator, consent from required participants, retention controls, encryption, and deletion workflow.
- **Diagnostics bundle:** user-approved export of app version, OS details, logs with secrets redacted, and connection statistics.
- **Quality controls:** manual resolution/FPS/bitrate settings plus adaptive suggestions based on measured network conditions.
- **Audio support:** optional, separately permissioned audio streaming with device selection and mute indicators.
- **Multiple simultaneous sessions:** resource-aware session management with clear per-session status and safe limits.
- **Trusted devices:** explicit enrollment, device verification, expiry, revocation, and a history of trust changes.
- **Quick support links/codes:** short-lived, single-use invitation codes with expiry, rate limits, and visible target approval.

## P2 — AI-assisted support

AI remains optional and advisory. It must never approve consent, grant permissions, execute remote actions, or make a device accessible.

- **Diagnostic explainer:** translate measured connection metrics and redacted error codes into understandable guidance.
- **Guided troubleshooting:** step-by-step checklists with user confirmation at each step.
- **Knowledge-base assistant:** retrieval from administrator-approved manuals, runbooks, and internal support articles with citations.
- **Session recap:** opt-in summary of approved session events and operator notes, excluding secrets and private content.
- **Adaptive quality advisor:** explain trade-offs and recommend bounded stream settings using real telemetry.
- **Support ticket drafting:** prepare a ticket summary for operator review; never submit externally without confirmation.
- **AI provider controls:** configurable providers, organization policy, data-region choices where available, retention disclosures, and per-feature disable switches.
- **Prompt/data protections:** redact secrets, constrain tool access, treat device content and retrieved documents as untrusted input, and prevent prompt injection from triggering privileged actions.

## P3 — Team and enterprise operations

- **Organization workspaces:** teams, departments, managed devices, and delegated administration.
- **Role-based access control:** least-privilege roles for owner, administrator, technician, auditor, and end user.
- **SSO and MFA:** enterprise identity integration and strong multi-factor authentication, with recovery and policy enforcement.
- **Approval workflows:** optional second-person approval for sensitive actions and privileged sessions.
- **Policy engine:** allowed session types, time windows, transfer limits, recording rules, and AI data policies.
- **Audit and compliance exports:** tamper-evident administrative events, export controls, and configurable retention.
- **Fleet health dashboard:** online state, app version, policy status, and aggregate reliability without unnecessary user surveillance.
- **Patch and update rings:** staged rollout, signed updates, rollback strategy, and administrator-controlled maintenance windows.
- **API and webhooks:** scoped tokens, event signatures, replay protection, rate limits, and revocation.
- **Branding and localization:** organization logo/theme, custom support instructions, and translated interface.

## P4 — Ecosystem and future platforms

- macOS and Linux host/viewer support after Windows security and reliability gates pass.
- Mobile companion apps for receiving support requests, approvals, and notifications; mobile remote control only where OS policy permits.
- Browser-based attended support viewer, with strict browser capability and permission boundaries.
- Service desk integrations (ticketing, asset inventory, identity providers) through scoped connectors.
- On-premises or private-cloud deployment option for organizations that need control of infrastructure.
- Usage analytics focused on product reliability and administrator-approved operational metrics.

## Quality attributes applying to every feature

- **Security:** threat-model review, least privilege, secure defaults, dependency review, and negative tests.
- **Privacy:** data minimization, explicit disclosure, configurable retention, and no secret or clipboard collection by default.
- **Reliability:** timeouts, cancellation, retries with backoff, recovery paths, and observable error states.
- **Performance:** measure CPU, memory, bandwidth, latency, and battery impact on representative hardware.
- **Accessibility:** keyboard operation, readable contrast, scalable text, and assistive-technology semantics.
- **Maintainability:** documented interfaces, automated tests, migration strategy, and feature flags for incomplete work.

## Delivery rule

A feature is marked **implemented** only when its code exists, tests cover expected and failure cases, security/privacy review is complete, documentation is updated, and the relevant CI/build checks pass. UI placeholders and roadmap entries are not functional features.
