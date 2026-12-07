import { randomUUID } from "node:crypto";
import Fastify, { type FastifyInstance } from "fastify";
import { z } from "zod";
import type { Pool } from "pg";
import type { AppEnvironment } from "./config/env.js";
import { hashPassword, verifyPassword, signAccessToken, verifyAccessToken, createDeviceCredential, hashDeviceCredential } from "./auth/crypto.js";

const RegisterSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  displayName: z.string().trim().min(2).max(80),
}).strict();

const LoginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
}).strict();

const DeviceEnrollSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  operatingSystem: z.enum(["windows", "linux", "macos"]),
}).strict();

const OrganizationCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
}).strict();

interface AuthUser { id: string; email: string }

export function buildApp(environment: AppEnvironment, pool?: Pool): FastifyInstance {
  const app = Fastify({
    logger: {
      level: environment.LOG_LEVEL,
      redact: {
        paths: ["req.headers.authorization", "req.headers.cookie", "headers.authorization", "headers.cookie", "*.password", "*.token", "*.apiKey", "*.secret", "*.deviceCredential"],
        censor: "[REDACTED]",
      },
    },
    trustProxy: false,
    disableRequestLogging: false,
    bodyLimit: 1024 * 1024,
  });

  const unavailable = (reply: { code: (status: number) => { send: (body: unknown) => unknown } }) =>
    reply.code(503).send({ error: "service_unavailable", message: "Database is not configured." });

  async function authenticatedUser(request: { headers: { authorization?: string | undefined } }): Promise<AuthUser | null> {
    const value = request.headers.authorization;
    if (!value?.startsWith("Bearer ")) return null;
    const claims = verifyAccessToken(value.slice(7), environment.AUTH_TOKEN_SECRET);
    if (!claims || !pool) return null;
    const result = await pool.query<{ id: string; email: string; status: string }>(
      "SELECT id, email, status FROM users WHERE id = $1",
      [claims.sub],
    );
    const user = result.rows[0];
    if (!user || user.status !== "active" || user.email !== claims.email) return null;
    return { id: user.id, email: user.email };
  }

  app.get("/health/live", async () => ({ status: "ok", service: "veytrix-control-plane" }));

  app.get("/health/ready", async (_request, reply) => {
    if (!pool) return reply.code(503).send({ status: "not_ready", dependencies: { postgres: "not-configured" } });
    try {
      await pool.query("SELECT 1");
      return reply.code(200).send({ status: "ready", dependencies: { postgres: "ok" } });
    } catch {
      return reply.code(503).send({ status: "not_ready", dependencies: { postgres: "unavailable" } });
    }
  });

  app.get("/", async () => ({
    name: "VEYTRIX Remote Control Plane",
    version: "0.2.0",
    status: "identity-device-foundation",
    documentation: "https://github.com/madcraves/Veytrix-Remote",
  }));

  app.post("/v1/auth/register", async (request, reply) => {
    if (!pool) return unavailable(reply);
    const parsed = RegisterSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "invalid_request", details: parsed.error.flatten() });
    const email = parsed.data.email.toLowerCase();
    const passwordHash = await hashPassword(parsed.data.password);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const userResult = await client.query<{ id: string; email: string }>(
        "INSERT INTO users (email, password_hash, display_name) VALUES ($1, $2, $3) RETURNING id, email",
        [email, passwordHash, parsed.data.displayName],
      );
      const user = userResult.rows[0];
      if (!user) throw new Error("User insert returned no row");
      const organizationId = randomUUID();
      const slug = `personal-${organizationId}`;
      await client.query(
        "INSERT INTO organizations (id, name, slug, type) VALUES ($1, $2, $3, 'personal')",
        [organizationId, `${parsed.data.displayName}'s workspace`, slug],
      );
      await client.query(
        "INSERT INTO organization_memberships (organization_id, user_id, role) VALUES ($1, $2, 'owner')",
        [organizationId, user.id],
      );
      await client.query("COMMIT");
      return reply.code(201).send({
        user: { id: user.id, email: user.email, displayName: parsed.data.displayName },
        organization: { id: organizationId, name: `${parsed.data.displayName}'s workspace`, role: "owner" },
        accessToken: signAccessToken(user, environment.AUTH_TOKEN_SECRET),
        tokenType: "Bearer",
        expiresIn: 900,
      });
    } catch (error) {
      await client.query("ROLLBACK");
      const code = (error as { code?: string }).code;
      if (code === "23505") return reply.code(409).send({ error: "email_already_registered" });
      request.log.error({ err: error }, "Account registration failed");
      return reply.code(500).send({ error: "registration_failed" });
    } finally {
      client.release();
    }
  });

  app.post("/v1/auth/login", async (request, reply) => {
    if (!pool) return unavailable(reply);
    const parsed = LoginSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "invalid_request", details: parsed.error.flatten() });
    const result = await pool.query<{ id: string; email: string; password_hash: string; display_name: string; status: string }>(
      "SELECT id, email, password_hash, display_name, status FROM users WHERE email = $1",
      [parsed.data.email.toLowerCase()],
    );
    const user = result.rows[0];
    if (!user || user.status !== "active" || !(await verifyPassword(parsed.data.password, user.password_hash))) {
      return reply.code(401).send({ error: "invalid_credentials" });
    }
    return reply.send({
      user: { id: user.id, email: user.email, displayName: user.display_name },
      accessToken: signAccessToken(user, environment.AUTH_TOKEN_SECRET),
      tokenType: "Bearer",
      expiresIn: 900,
    });
  });

  app.get("/v1/auth/me", async (request, reply) => {
    if (!pool) return unavailable(reply);
    const user = await authenticatedUser(request);
    if (!user) return reply.code(401).send({ error: "unauthorized" });
    const result = await pool.query<{ display_name: string; created_at: Date }>(
      "SELECT display_name, created_at FROM users WHERE id = $1",
      [user.id],
    );
    return reply.send({ user: { ...user, displayName: result.rows[0]?.display_name, createdAt: result.rows[0]?.created_at } });
  });

  app.post("/v1/organizations", async (request, reply) => {
    if (!pool) return unavailable(reply);
    const user = await authenticatedUser(request);
    if (!user) return reply.code(401).send({ error: "unauthorized" });
    const parsed = OrganizationCreateSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "invalid_request", details: parsed.error.flatten() });

    const organizationId = randomUUID();
    const baseSlug = parsed.data.name.toLowerCase()
      .normalize("NFKD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "organization";
    const slug = `${baseSlug}-${organizationId.slice(0, 8)}`;
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const created = await client.query<{ id: string; name: string; slug: string; type: string }>(
        "INSERT INTO organizations (id, name, slug, type) VALUES ($1, $2, $3, 'business') RETURNING id, name, slug, type",
        [organizationId, parsed.data.name, slug],
      );
      const organization = created.rows[0];
      if (!organization) throw new Error("Organization insert returned no row");
      await client.query(
        "INSERT INTO organization_memberships (organization_id, user_id, role) VALUES ($1, $2, 'owner')",
        [organization.id, user.id],
      );
      await client.query("COMMIT");
      return reply.code(201).send({ organization: { ...organization, role: "owner" } });
    } catch (error) {
      await client.query("ROLLBACK");
      request.log.error({ err: error }, "Organization creation failed");
      return reply.code(500).send({ error: "organization_creation_failed" });
    } finally {
      client.release();
    }
  });

  app.get("/v1/organizations", async (request, reply) => {
    if (!pool) return unavailable(reply);
    const user = await authenticatedUser(request);
    if (!user) return reply.code(401).send({ error: "unauthorized" });
    const result = await pool.query(
      `SELECT o.id, o.name, o.slug, o.type, m.role, o.created_at
       FROM organizations o
       INNER JOIN organization_memberships m ON m.organization_id = o.id
       WHERE m.user_id = $1 ORDER BY o.created_at ASC`,
      [user.id],
    );
    return reply.send({ organizations: result.rows });
  });

  app.post("/v1/devices/enroll", async (request, reply) => {
    if (!pool) return unavailable(reply);
    const user = await authenticatedUser(request);
    if (!user) return reply.code(401).send({ error: "unauthorized" });
    const parsed = DeviceEnrollSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "invalid_request", details: parsed.error.flatten() });
    const membership = await pool.query<{ role: string }>(
      "SELECT role FROM organization_memberships WHERE organization_id = $1 AND user_id = $2",
      [parsed.data.organizationId, user.id],
    );
    const role = membership.rows[0]?.role;
    if (!role || !["owner", "admin", "technician"].includes(role)) {
      return reply.code(403).send({ error: "organization_access_denied" });
    }
    const credential = createDeviceCredential();
    const result = await pool.query<{ id: string; organization_id: string; name: string; operating_system: string; created_at: Date }>(
      `INSERT INTO devices (organization_id, enrolled_by_user_id, name, operating_system, device_credential_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, organization_id, name, operating_system, created_at`,
      [parsed.data.organizationId, user.id, parsed.data.name, parsed.data.operatingSystem, hashDeviceCredential(credential)],
    );
    const device = result.rows[0];
    if (!device) return reply.code(500).send({ error: "device_enrollment_failed" });
    return reply.code(201).send({
      device: { id: device.id, organizationId: device.organization_id, name: device.name, operatingSystem: device.operating_system, createdAt: device.created_at },
      deviceCredential: credential,
      credentialNotice: "Store this credential securely. It is shown only once and cannot be recovered.",
    });
  });

  app.get("/v1/devices", async (request, reply) => {
    if (!pool) return unavailable(reply);
    const user = await authenticatedUser(request);
    if (!user) return reply.code(401).send({ error: "unauthorized" });
    const result = await pool.query(
      `SELECT d.id, d.organization_id, d.name, d.operating_system, d.status, d.last_seen_at, d.created_at
       FROM devices d
       INNER JOIN organization_memberships m ON m.organization_id = d.organization_id
       WHERE m.user_id = $1 ORDER BY d.created_at DESC`,
      [user.id],
    );
    return reply.send({ devices: result.rows });
  });

  return app;
}
