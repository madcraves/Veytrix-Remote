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

test("readiness endpoint explicitly reports unintegrated dependencies", async () => {
  const app = buildApp(loadEnvironment({ NODE_ENV: "test" }));
  try {
    const response = await app.inject({ method: "GET", url: "/health/ready" });
    assert.equal(response.statusCode, 200);
    assert.equal(response.json().dependencies, "not-integrated");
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
