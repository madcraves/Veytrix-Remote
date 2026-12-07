# VEYTRIX Control Plane API

TypeScript/Fastify API foundation for VEYTRIX Remote.

## Requirements

- Node.js 22 or newer
- PostgreSQL 15 or newer
- npm 10 or newer

## Local setup

From this directory:

```bash
npm install
cp .env.example .env
```

Set `DATABASE_URL` to your PostgreSQL database and replace `AUTH_TOKEN_SECRET` with at least 32 random characters. Never commit a real `.env` file or production secrets.

Apply the initial schema:

```bash
npm run db:migrate
```

Start the API:

```bash
npm run dev
```

Default listener: `127.0.0.1:8080`. Configure `HOST`, `PORT`, `NODE_ENV`, `LOG_LEVEL`, `DATABASE_URL` and `AUTH_TOKEN_SECRET` through the environment.

## Implemented API surface

- `GET /` — service identity.
- `GET /health/live` — process liveness.
- `GET /health/ready` — PostgreSQL connectivity; returns 503 if database is absent/unavailable.
- `POST /v1/auth/register` — creates an account and personal workspace.
- `POST /v1/auth/login` — verifies password and returns a 15-minute signed bearer token.
- `GET /v1/auth/me` — current authenticated account.
- `GET /v1/organizations` — organizations visible to the authenticated member.
- `POST /v1/devices/enroll` — enrolls a device in an organization where the caller has owner/admin/technician membership. Device credential is returned once.
- `GET /v1/devices` — lists devices only from organizations the caller belongs to.

All SQL uses parameterized queries. Passwords are hashed using Node.js scrypt. Device credentials are stored as hashes. Access tokens are HMAC-SHA256 signed and short-lived.

## Validation

```bash
npm test
npm run typecheck
npm run build
```

## Important current limitations

This is an early development slice, not production-ready identity. Email verification, password reset, MFA/passkeys, refresh-token rotation/revocation, rate limiting, abuse detection, formal session management, device-authentication/heartbeat, organization administration endpoints, audit events, and full tenant-isolation/RLS hardening are not implemented yet. Deploy only behind a firewall while developing. Do not expose the API publicly until the remaining security controls and end-to-end tests are complete.
