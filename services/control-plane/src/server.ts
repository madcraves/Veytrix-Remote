import "dotenv/config";
import { buildApp } from "./app.js";
import { loadEnvironment } from "./config/env.js";
import { createDatabasePool } from "./db/pool.js";

async function main(): Promise<void> {
  const environment = loadEnvironment();
  const pool = environment.DATABASE_URL ? createDatabasePool(environment.DATABASE_URL) : undefined;
  const app = buildApp(environment, pool);

  const shutdown = async (signal: string): Promise<void> => {
    app.log.info({ signal }, "Shutting down control plane");
    try {
      await app.close();
      await pool?.end();
      process.exitCode = 0;
    } catch (error) {
      app.log.error({ err: error }, "Graceful shutdown failed");
      process.exitCode = 1;
    }
  };

  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));

  try {
    await app.listen({ host: environment.HOST, port: environment.PORT });
  } catch (error) {
    app.log.error({ err: error }, "Control plane failed to start");
    await pool?.end();
    process.exitCode = 1;
  }
}

void main();
