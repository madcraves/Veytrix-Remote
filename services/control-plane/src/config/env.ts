import { z } from "zod";

const EnvironmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  DATABASE_URL: z.string().url().optional(),
  AUTH_TOKEN_SECRET: z.string().min(32).default("development-only-change-this-secret-123456"),
});

export type AppEnvironment = z.infer<typeof EnvironmentSchema>;

export function loadEnvironment(source: NodeJS.ProcessEnv = process.env): AppEnvironment {
  const parsed = EnvironmentSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid control-plane environment: ${details}`);
  }
  if (parsed.data.NODE_ENV === "production" && (!parsed.data.DATABASE_URL || parsed.data.AUTH_TOKEN_SECRET === "development-only-change-this-secret-123456")) {
    throw new Error("Production requires DATABASE_URL and a unique AUTH_TOKEN_SECRET.");
  }
  return parsed.data;
}
