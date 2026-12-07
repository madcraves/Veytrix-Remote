import assert from "node:assert/strict";
import test from "node:test";
import { buildApp } from "./app.js";
import { loadEnvironment } from "./config/env.js";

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
