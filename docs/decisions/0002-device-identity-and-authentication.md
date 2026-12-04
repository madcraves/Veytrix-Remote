# ADR 0002 — Device identity and session authentication

- **Status:** Accepted as a design constraint; implementation pending.
- **Date:** 2026-12-04

## Context

VEYTRIX needs a stable way to identify enrolled devices without treating a guessable or copied identifier as proof that a device is trusted. The first desktop increment now creates a random public device ID and persists it locally. That ID is only a lookup label.

## Decision

1. A device ID is public metadata. It must never act as a password, bearer token, authentication factor, or authorization grant.
2. Each enrolled device must have a separate cryptographic key pair. The private key must be generated with an operating-system cryptographic provider and stored using an OS-protected credential/key store. It must not be written as plaintext to the app data directory or logs.
3. Device enrollment requires an authenticated account and a server-issued, single-use challenge. The device proves possession of its private key by signing the challenge; the server binds the public key to the account and device record.
4. Device authentication and user authentication are separate checks. A valid device key alone does not authorize a remote session.
5. Each session must use short-lived, narrowly scoped authorization bound to the requesting account, target device, session identifier, permissions, expiry, and anti-replay nonce.
6. Attended sessions require a fresh approval on the target device. Screen viewing, remote input, clipboard, and file transfer are separate permission scopes. The target must have a visible active-session indicator and immediate revocation.
7. Device revocation must invalidate future session authorization. Re-enrollment creates a new key pair; the server must not be able to recover a device's private key.

## Consequences

- Device ID lookup may be used to locate a device record but never to grant access.
- The Windows implementation must use a supported Windows credential/key protection API, not a custom encryption scheme.
- Backend registration, challenge signing/verification, account authentication, token issuance, revocation, and audit events are required before Connect can be enabled.
- Key storage and cryptographic protocol choices require platform-specific tests and security review before commercial release.

## Current implementation boundary

Implemented: locally generated random public device ID persisted in the application data directory and displayed in the client.

Not implemented: device key pair, OS-protected private-key storage, account authentication, enrollment API, server challenge, device certificate, session tokens, authorization, signalling, or remote sessions.
