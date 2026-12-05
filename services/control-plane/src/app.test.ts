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
