import Fastify, { type FastifyInstance } from "fastify";
import type { AppEnvironment } from "./config/env.js";

export function buildApp(environment: AppEnvironment): FastifyInstance {
  const app = Fastify({
    logger: {
      level: environment.LOG_LEVEL,
      redact: {
        paths: [
          "req.headers.authorization",
          "req.headers.cookie",
          "headers.authorization",
          "headers.cookie",
          "*.password",
          "*.token",
          "*.apiKey",
          "*.secret",
        ],
        censor: "[REDACTED]",
      },
    },
    trustProxy: false,
    disableRequestLogging: false,
  });

  app.get("/health/live", async () => ({
    status: "ok",
    service: "veytrix-control-plane",
  }));

  // This initial readiness check only confirms that the HTTP process is accepting
  // requests. Database/cache dependency checks will be added with their adapters.
  app.get("/health/ready", async (_request, reply) => {
    return reply.code(200).send({
      status: "ready",
      service: "veytrix-control-plane",
      dependencies: "not-integrated",
    });
  });

  app.get("/", async () => ({
    name: "VEYTRIX Remote Control Plane",
    version: "0.1.0",
    status: "foundation",
    documentation: "https://github.com/madcraves/Veytrix-Remote",
  }));

  return app;
}
