# VEYTRIX Remote — Security Threat Model

**Status:** Initial requirements; subject to revision before implementation and independent review.

## 1. Security objectives

Protect the confidentiality, integrity, and availability of remote sessions; prevent unauthorized viewing or control; protect account and device identities; and make consent and active access understandable to the person at the target device.

## 2. Assets

- Account credentials, session tokens, device identity keys, and recovery material.
- Screen content, keyboard/mouse input, clipboard data, transferred files, and chat messages.
- Session authorization decisions and permission scopes.
- Device inventory, connection metadata, audit records, and licensing data.
- Signing keys, update metadata, backend secrets, and database backups.

## 3. Threat actors and scenarios

- An unauthenticated internet attacker probing public endpoints.
- A malicious authenticated account holder attempting access to another user's device.
- A compromised endpoint or stolen session token.
- A network attacker attempting interception, replay, downgrade, or signalling manipulation.
- A malicious or compromised dependency, build runner, update server, or administrator.
- An insider attempting to access session data or production secrets.
- Social engineering that tricks a target user into approving a session.

## 4. Required mitigations

| Threat | Required controls |
|---|---|
| Unauthorized session | Strong authentication, device identity, server-side authorization, target-side approval |
| Consent confusion | Clear requester identity, requested scopes, Accept/Reject, visible active-session indicator |
| Token theft/replay | Short-lived scoped tokens, rotation, audience binding, nonce/replay protection |
| Network interception | TLS for services; authenticated WebRTC peer setup; DTLS-SRTP for media |
| Privilege escalation | Narrow Rust bridge, least privilege, validation in native core, OS permission boundaries |
| Abuse/brute force | Rate limits, progressive abuse controls, monitoring, account/device revocation |
| Malicious updates | Signed artifacts, signed update metadata, signature verification, rollback protection |
| Secret leakage | OS secure storage, secret redaction, restricted CI secrets, rotation procedures |
| Dependency compromise | Lockfiles, dependency review/audit, update policy, SBOM for releases |
| Data exposure | Data minimization, scoped access, encryption at rest where appropriate, retention limits |
| File-transfer abuse | Explicit per-session permission, safe destination handling, size limits, integrity verification |
| Denial of service | Request limits, resource quotas, timeouts, backpressure, operational monitoring |

## 5. Consent and authorization model

- Attended access is denied by default and requires a fresh, visible approval at the target.
- Approval is bound to the requesting identity, target device, session, permission scopes, and expiry.
- Screen viewing and remote input are separate permissions; clipboard and file transfer are separate permissions.
- The target can revoke access immediately and can always terminate the session.
- A prior approval does not authorize future sessions.
- Unattended access must be separately enrolled locally, visibly indicated, protected by strong authentication, narrowly scoped, logged, and revocable.
- No hidden mode, consent bypass, or stealth persistence is permitted.

## 6. Cryptographic requirements

Use established protocol implementations and maintained libraries. Do not design custom ciphers, key exchange, or authentication primitives. The final design must specify device key generation, identity verification, key rotation/revocation, session binding, token audience/expiry, replay protection, and recovery. Have the protocol independently reviewed before production use.

## 7. Privacy requirements

Do not collect or retain screen frames, keystrokes, clipboard payloads, or transferred file contents for telemetry. Logs should contain only the minimum metadata required for security and troubleshooting. Publish retention periods and access rules before launch.

## 8. Secure development and release

- Protect the default branch and require review for security-sensitive changes.
- Keep dependency lockfiles and review dependency changes.
- Never commit credentials, signing keys, production connection strings, or user data.
- Run formatting, static analysis, tests, dependency audits, and secret scanning in CI.
- Sign release artifacts and verify updates before applying them.
- Maintain a vulnerability reporting and incident response process.

## 9. Release-blocking tests

Before a commercial release, automated and manual tests must demonstrate rejection of unauthenticated, unauthorized, expired, replayed, revoked, and wrong-device requests; correct consent and scope enforcement; encrypted peer transport; secure file-transfer behavior; update signature verification; and safe recovery from network interruptions.

This threat model is not a security certification. Revisit it whenever the architecture, permissions, transport, or data collection changes.
