# VEYTRIX Control Plane API

Initial TypeScript/Fastify service scaffold for the VEYTRIX SaaS control plane.

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Local run

```bash
npm install
npm run dev
```

The service listens on `127.0.0.1:8080` by default. Configure `HOST`, `PORT`, `NODE_ENV`, and `LOG_LEVEL` through the environment.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Current endpoints

- `GET /` — service identity and foundation status.
- `GET /health/live` — process liveness.
- `GET /health/ready` — initial HTTP readiness only.

**Important:** readiness currently does not verify PostgreSQL or Redis. Those adapters are not integrated yet. No account, authentication, tenant, device, session, entitlement, payment, or signalling endpoints are implemented. Do not expose this scaffold as a production SaaS API.

## Next implementation slices

1. PostgreSQL connection, migrations, and health checks.
2. Organization and membership schema with tenant isolation tests.
3. Authentication/session management and RBAC.
4. Device enrollment and cryptographic identity.
5. Session request, target consent, and short-lived capabilities.
6. Entitlement engine and usage metering.
