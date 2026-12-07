import assert from "node:assert/strict";
import test from "node:test";
import { buildApp } from "./app.js";
import { loadEnvironment } from "./config/env.js";
import type { Pool } from "pg";
import { signAccessToken } from "./auth/crypto.js";

test("live health endpoint reports process liveness", async () => {
  const app = buildApp(loadEnvironment({ NODE_ENV: "test" }));
  try {
    const response = await app.inject({ method: "GET", url: "/health/live" });
    assert.equal(response.statusCode, 200);
    assert.equal(response.json().status, "ok");
  } finally {
    await app.close();
  }
});

test("readiness endpoint fails closed when PostgreSQL is not configured", async () => {
  const app = buildApp(loadEnvironment({ NODE_ENV: "test" }));
  try {
    const response = await app.inject({ method: "GET", url: "/health/ready" });
    assert.equal(response.statusCode, 503);
    assert.equal(response.json().dependencies.postgres, "not-configured");
  } finally {
    await app.close();
  }
});

test("environment rejects an invalid port", () => {
  assert.throws(() => loadEnvironment({ PORT: "70000" }), /Invalid control-plane environment/);
});

import { evaluateAiAction } from "./ai/policy.js";

test("AI read-only explanations require an active consented session", () => {
  const decision = evaluateAiAction({
    action: "explain_diagnostic",
    approvedByUser: false,
    approvedByPolicy: false,
    targetConsentActive: true,
    sessionId: "session-1",
  });
  assert.equal(decision.outcome, "allow");
  assert.equal(decision.risk, "read_only");
});

test("AI low-risk diagnostics require organization policy approval", () => {
  const decision = evaluateAiAction({
    action: "collect_approved_diagnostics",
    approvedByUser: false,
    approvedByPolicy: false,
    targetConsentActive: true,
    sessionId: "session-1",
  });
  assert.equal(decision.outcome, "deny");
});

test("AI sensitive actions require explicit user approval", () => {
  const decision = evaluateAiAction({
    action: "restart_application",
    approvedByUser: false,
    approvedByPolicy: true,
    targetConsentActive: true,
    sessionId: "session-1",
  });
  assert.equal(decision.outcome, "require_approval");
});

test("AI destructive and arbitrary command actions are denied", () => {
  for (const action of ["delete_user_data", "change_security_setting", "run_arbitrary_command"] as const) {
    const decision = evaluateAiAction({
      action,
      approvedByUser: true,
      approvedByPolicy: true,
      targetConsentActive: true,
      sessionId: "session-1",
    });
    assert.equal(decision.outcome, "deny");
  }
});

test("AI actions are denied without active target consent or session context", () => {
  const noConsent = evaluateAiAction({
    action: "explain_diagnostic",
    approvedByUser: true,
    approvedByPolicy: true,
    targetConsentActive: false,
    sessionId: "session-1",
  });
  const noSession = evaluateAiAction({
    action: "explain_diagnostic",
    approvedByUser: true,
    approvedByPolicy: true,
    targetConsentActive: true,
    sessionId: " ",
  });
  assert.equal(noConsent.outcome, "deny");
  assert.equal(noSession.outcome, "deny");
});

import { hashPassword, verifyPassword, signAccessToken, verifyAccessToken } from "./auth/crypto.js";

test("password hashes verify without storing the original password", async () => {
  const encoded = await hashPassword("correct horse battery staple");
  assert.notEqual(encoded, "correct horse battery staple");
  assert.equal(await verifyPassword("correct horse battery staple", encoded), true);
  assert.equal(await verifyPassword("incorrect password", encoded), false);
});

test("access tokens are signed, expire, and reject tampering", () => {
  const now = 1_800_000_000_000;
  const token = signAccessToken({ id: "user-123", email: "user@example.com" }, "a".repeat(32), now);
  assert.equal(verifyAccessToken(token, "a".repeat(32), now)?.sub, "user-123");
  assert.equal(verifyAccessToken(token, "b".repeat(32), now), null);
  assert.equal(verifyAccessToken(token, "a".repeat(32), now + 901_000), null);
  assert.equal(verifyAccessToken(token + "x", "a".repeat(32), now), null);
});

test("MSP owner can create a business organization", async () => {
  const user = { id: "user-123", email: "owner@example.com", status: "active" };
  const statements: string[] = [];
  const fakeClient = {
    query: async (sql: string) => {
      statements.push(sql);
      if (sql.includes("INSERT INTO organizations")) {
        return { rows: [{ id: "org-123", name: "Acme IT Services", slug: "acme-it-services-org123", type: "business" }] };
      }
      return { rows: [] };
    },
    release: () => undefined,
  };
  const fakePool = {
    query: async () => ({ rows: [user] }),
    connect: async () => fakeClient,
  } as unknown as Pool;
  const environment = loadEnvironment({ NODE_ENV: "test", AUTH_TOKEN_SECRET: "t".repeat(32) });
  const app = buildApp(environment, fakePool);
  try {
    const token = signAccessToken({ id: user.id, email: user.email }, environment.AUTH_TOKEN_SECRET);
    const response = await app.inject({
      method: "POST",
      url: "/v1/organizations",
      headers: { authorization: `Bearer ${token}` },
      payload: { name: "Acme IT Services" },
    });
    assert.equal(response.statusCode, 201);
    assert.equal(response.json().organization.type, "business");
    assert.equal(response.json().organization.role, "owner");
    assert.ok(statements.some((sql) => sql === "BEGIN"));
    assert.ok(statements.some((sql) => sql.includes("INSERT INTO organization_memberships")));
    assert.ok(statements.some((sql) => sql === "COMMIT"));
  } finally {
    await app.close();
  }
});

test("organization creation rejects unauthenticated and invalid requests", async () => {
  const user = { id: "user-123", email: "owner@example.com", status: "active" };
  const fakePool = {
    query: async () => ({ rows: [user] }),
    connect: async () => ({ query: async () => ({ rows: [] }), release: () => undefined }),
  } as unknown as Pool;
  const environment = loadEnvironment({ NODE_ENV: "test", AUTH_TOKEN_SECRET: "t".repeat(32) });
  const app = buildApp(environment, fakePool);
  try {
    const unauthenticated = await app.inject({
      method: "POST",
      url: "/v1/organizations",
      payload: { name: "Acme IT Services" },
    });
    assert.equal(unauthenticated.statusCode, 401);

    const token = signAccessToken({ id: user.id, email: user.email }, environment.AUTH_TOKEN_SECRET);
    const invalid = await app.inject({
      method: "POST",
      url: "/v1/organizations",
      headers: { authorization: `Bearer ${token}` },
      payload: { name: " " },
    });
    assert.equal(invalid.statusCode, 400);
  } finally {
    await app.close();
  }
});
