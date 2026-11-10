import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const file = ".env.local";
const existing = existsSync(file) ? readFileSync(file, "utf8") : "";
if (process.env.BETTER_AUTH_SECRET || /^\s*(?:export\s+)?BETTER_AUTH_SECRET\s*=/m.test(existing)) {
  console.log("Niri auth already has a secret. Restart the server after configuration changes.");
} else {
  const secret = randomBytes(32).toString("base64url");
  const prefix = existing && !existing.endsWith("\n") ? "\n" : "";
  appendFileSync(file, `${prefix}BETTER_AUTH_SECRET=${secret}\n`, { mode: 0o600 });
  console.log("Niri auth is configured. Start or restart the server.");
}
