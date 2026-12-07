import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createDatabasePool } from "./pool.js";
import { loadEnvironment } from "../config/env.js";

async function migrate(): Promise<void> {
  const environment = loadEnvironment();
  if (!environment.DATABASE_URL) throw new Error("DATABASE_URL is required to apply the schema.");
  const pool = createDatabasePool(environment.DATABASE_URL);
  try {
    const schemaPath = resolve(process.cwd(), "src/db/schema.sql");
    const schema = await readFile(schemaPath, "utf8");
    await pool.query(schema);
    process.stdout.write("VEYTRIX database schema applied successfully.\n");
  } finally {
    await pool.end();
  }
}

void migrate().catch((error: unknown) => {
  process.stderr.write(`Database migration failed: ${error instanceof Error ? error.message : "unknown error"}\n`);
  process.exitCode = 1;
});
