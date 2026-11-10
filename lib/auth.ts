import "server-only";

import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { getMigrations } from "better-auth/db/migration";

async function initializeAuth(secret: string) {
  const path = resolve(process.env.NIRI_AUTH_DB_PATH || ".niri/auth.sqlite");
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(path);
  try {
    const options = {
      appName: "Niri",
      secret,
      baseURL: process.env.BETTER_AUTH_URL || {
        allowedHosts: ["localhost", "localhost:*", "127.0.0.1", "127.0.0.1:*"],
        protocol: "http",
      },
      database,
      emailAndPassword: { enabled: true, minPasswordLength: 12 },
      rateLimit: { enabled: true },
    } satisfies BetterAuthOptions;
    const { runMigrations } = await getMigrations(options);
    await runMigrations();
    return betterAuth(options);
  } catch (error) {
    database.close();
    throw error;
  }
}

const runtime = globalThis as typeof globalThis & {
  niriAuth?: ReturnType<typeof initializeAuth>;
};

export async function getAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) return null;
  runtime.niriAuth ??= initializeAuth(secret).catch((error) => {
    runtime.niriAuth = undefined;
    throw error;
  });
  return runtime.niriAuth;
}
