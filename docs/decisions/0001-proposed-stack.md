# ADR 0001: Proposed product architecture and technology boundaries

- **Status:** Proposed — not yet validated by a working prototype
- **Date:** 2026-12-04

## Context

VEYTRIX Remote needs a maintainable desktop UI, performance-sensitive native operations, real-time peer connectivity, and a backend for accounts and device authorization. Security boundaries must remain explicit across these components.

## Decision

Use the following as the initial architecture direction:

- Flutter for desktop UI.
- Rust for the native core and security-sensitive platform operations.
- WebRTC for real-time media/data transport, with ICE and TURN fallback.
- A backend service with PostgreSQL for durable account, device, session, and entitlement records.
- TLS for client/service communication and established WebRTC DTLS-SRTP protection for peer media.

## Consequences

- The Flutter/Rust interface must be narrow, typed, versioned, and tested.
- Windows capture/input integration requires platform-specific design and consent-aware permission handling.
- WebRTC signalling must authenticate and authorize peers; transport encryption alone does not establish user identity or consent.
- TURN infrastructure, abuse controls, operational monitoring, and data retention become deployment responsibilities.
- Toolchain and dependency versions must be selected, pinned, and tested before Phase 1 begins.

## Revisit when

A Windows prototype, measured latency, packaging constraints, security review, or platform API limitations show that a proposed component is unsuitable.
