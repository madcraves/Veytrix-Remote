import { buildApp } from "./app.js";
import { loadEnvironment } from "./config/env.js";

async function main(): Promise<void> {
  const environment = loadEnvironment();
  const app = buildApp(environment);

  const shutdown = async (signal: string): Promise<void> => {
    app.log.info({ signal }, "Shutting down control plane");
    try {
      await app.close();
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
    process.exitCode = 1;
  }
}

void main();
