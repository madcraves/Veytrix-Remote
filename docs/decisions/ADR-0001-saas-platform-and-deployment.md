# ADR-0001: SaaS platform and deployment model

- **Status:** Accepted as the product architecture baseline
- **Date:** 2026-12-05
- **Decision owners:** VEYTRIX Remote project
- **Related:** [SaaS platform architecture](../architecture/saas-platform.md), [deployment models](../architecture/deployment-models.md)

## Context

VEYTRIX will target customers in Pakistan and worldwide from day one. Commercial plans must support a hybrid subscription model based on technician seats, managed devices, and concurrent sessions. Hosting must support both VEYTRIX-managed cloud SaaS and an optional self-hosted enterprise edition.

The desktop client foundation is currently early-stage. There is no production backend, authentication, signalling, billing, or remote-session implementation. The architecture must avoid premature claims and avoid coupling the client to a payment provider or hosting vendor.

## Decision

1. Build one product platform with a managed multi-tenant cloud deployment and a self-hosted enterprise deployment.
2. Use a modular monolith for the initial backend control plane, with separately deployable realtime signalling and TURN infrastructure.
3. Use TypeScript/Node.js with Fastify for the initial API, PostgreSQL for durable data, Redis for ephemeral coordination, and S3-compatible object storage.
4. Keep the desktop app in Flutter + Rust and communicate through versioned HTTPS/WebSocket APIs.
5. Model personal workspaces as organizations; enforce tenant boundaries in every service and data access path.
6. Define subscriptions as server-side entitlements across technician seats, enrolled managed devices, and concurrent sessions.
7. Use a provider-neutral billing adapter; select and enable payment providers only after country, settlement, tax, and merchant eligibility checks.
8. Reuse the same signed application images, API contracts, migrations, authorization rules, and entitlement engine for self-hosted enterprise.
9. Use signed enterprise license documents with offline verification and bounded renewal grace; never ship signing private keys.
10. Require explicit target-side consent for attended sessions. A subscription, account role, or device registration never grants remote access by itself.

## Consequences

### Positive
- Supports local and international customers without maintaining separate product editions.
- Keeps billing and deployment provider choices replaceable.
- Makes tenant isolation and commercial enforcement server-side.
- Provides a realistic path from a testable monolith to independently scaled services.
- Enables enterprise customers to control infrastructure and data location.

### Trade-offs
- Multi-tenant security requires rigorous automated isolation tests and careful operational access controls.
- Self-hosting increases packaging, support, upgrade, and compatibility burden.
- Hybrid metering is more complex than a single-seat license and must be atomic under concurrency.
- International payments, currency settlement, tax and privacy obligations need market-by-market review.

## Rejected alternatives

- **Cloud-only:** rejected because the product decision explicitly includes self-hosted enterprise.
- **Separate cloud and on-prem codebases:** rejected because they create security drift and duplicate maintenance.
- **Microservices from day one:** rejected as unnecessary operational complexity before usage and team scale are known.
- **Client-side licensing or payment validation:** rejected because clients are untrusted and can be modified.
- **Single metric pricing:** rejected because the chosen commercial model combines seats, devices, and concurrent sessions.

## Validation required

- Threat model and tenant-isolation review.
- API contract and database migration tests.
- Race-condition tests for concurrent-session reservations.
- Billing webhook signature, replay, and idempotency tests.
- Self-hosted clean-install, upgrade, rollback, backup, and restore tests.
- Two-device consent and remote-session end-to-end acceptance.
