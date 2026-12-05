# VEYTRIX Remote — Deployment Models

This document defines the operational contract for the two supported VEYTRIX hosting options. Both options use the same application version, API contracts, authorization rules, and entitlement engine.

## Managed cloud SaaS

**Operator:** VEYTRIX  
**Customer responsibility:** account security, organization membership, endpoint enrollment, session consent, and customer-side policies.

VEYTRIX operates the API/control plane, signalling, regional TURN capacity, managed database, cache, object storage, observability, backups, and release pipeline. Customers use the public web dashboard and desktop client. Tenant data is isolated logically by organization, with dedicated deployments available only where contracted.

Cloud service requirements:
- Regional deployment and documented data location.
- Tenant-scoped authorization, queries, cache keys, jobs, storage paths, and audit.
- Automated migrations with rollback/forward-fix strategy.
- Encrypted backups and periodic restore drills.
- Usage metering for technician seats, enrolled devices, concurrent sessions, TURN bandwidth, storage, and optional AI credits.
- Service health/status communication and incident response.
- Customer export/deletion and retention workflows.

## Self-hosted enterprise

**Operator:** customer organization  
**Customer responsibility:** infrastructure, network exposure, identity integrations, data residency, backups, patching, monitoring, and operational access.

VEYTRIX supplies signed release images, migration tooling, configuration templates, upgrade/rollback instructions, and a signed enterprise entitlement. The customer may deploy on its own cloud or data centre. A VEYTRIX-hosted license validation endpoint may be used when configured, but offline grace/renewal behavior must be supported.

Initial packaging path:
1. Document a reproducible local Docker Compose development stack.
2. Publish versioned signed container images and an SBOM.
3. Add an example production-oriented Compose bundle for small installations.
4. Add Helm charts only after health checks, persistence, secrets, scaling, upgrades, and backup behavior are proven.

Self-hosted support access is off by default. Any temporary support access must be customer-enabled, time-limited, permission-scoped, and audited.

## Shared contract

- Same API versioning and database migration lineage.
- Same tenant and role model.
- Same session authorization and consent requirements.
- Same server-side entitlement evaluation.
- Same signed application artifacts.
- Deployment-specific configuration is externalized; customer forks are not the supported upgrade path.

## Differences

| Concern | Managed SaaS | Self-hosted enterprise |
|---|---|---|
| Infrastructure operations | VEYTRIX | Customer |
| Tenant isolation | Shared multi-tenant by default; dedicated option by contract | Customer-controlled instance boundary |
| Data residency | Published regions and contractual options | Customer-selected location |
| Billing | Subscription checkout and usage/add-ons | Signed enterprise license / contract |
| Updates | VEYTRIX-managed rollout | Customer-controlled rollout |
| Backups | VEYTRIX-operated and tested | Customer-operated with VEYTRIX runbooks |
| Support access | Controlled platform operations | Disabled by default; customer approval required |

## Readiness gate

A self-hosted edition is not commercially supported until a clean install, upgrade, rollback, license verification, backup, restore, tenant isolation, and two-device remote session test pass on a documented environment.
