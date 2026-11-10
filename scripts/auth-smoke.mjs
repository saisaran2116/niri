import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const port = process.env.NIRI_AUTH_TEST_PORT ?? "3010";
const base = `http://127.0.0.1:${port}`;
const directory = await mkdtemp(join(tmpdir(), "niri-auth-test-"));
const databasePath = join(directory, "auth.sqlite");
const next = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const server = spawn(process.execPath, [next, "start", "--hostname", "127.0.0.1", "--port", port], {
  env: {
    ...process.env,
    BETTER_AUTH_SECRET: randomBytes(32).toString("base64url"),
    BETTER_AUTH_URL: "",
    NIRI_AUTH_DB_PATH: databasePath,
  },
  stdio: "inherit",
});
const stopped = once(server, "exit");
let browser;

try {
  let healthy = false;
  for (let attempt = 0; attempt < 60 && server.exitCode === null; attempt += 1) {
    const response = await fetch(`${base}/api/auth/ok`).catch(() => null);
    if (response?.ok) {
      healthy = true;
      break;
    }
    await delay(150);
  }
  assert.ok(healthy, "Auth service did not start");

  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const name = "Niri Test Bowler";
  const email = "niri-test@example.com";
  const password = randomBytes(24).toString("base64url");

  await page.goto(base);
  await page.getByRole("link", { name: "Account", exact: true }).click();
  await page.waitForURL("**/login");
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  const passwordField = page.getByLabel("Password", { exact: true });
  await passwordField.fill(password);
  await page.getByRole("button", { name: "Show password" }).click();
  assert.equal(await passwordField.getAttribute("type"), "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  assert.equal(await passwordField.getAttribute("type"), "password");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/account");
  await page.getByText(email, { exact: true }).waitFor();
  await page.reload();
  await page.getByText(name, { exact: true }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

  const sessionCookie = (await page.context().cookies()).find((cookie) => cookie.name.endsWith("session_token"));
  assert.equal(sessionCookie?.httpOnly, true);
  const rejected = await page.request.post(`${base}/api/auth/sign-out`, { headers: { Origin: "https://untrusted.example" }, data: {} });
  assert.equal(rejected.status(), 403);

  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    const stored = database.prepare("SELECT password FROM account").get();
    assert.ok(stored?.password);
    assert.notEqual(stored.password, password);
  } finally {
    database.close();
  }

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/login");
  const replay = await page.request.get(`${base}/api/auth/get-session`, {
    headers: { Cookie: `${sessionCookie.name}=${sessionCookie.value}` },
  });
  assert.equal(await replay.json(), null);

  await page.getByLabel("Email").fill(email);
  await passwordField.fill("incorrect-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("alert").getByText("The email or password is incorrect.").waitFor();
  await passwordField.fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("**/account");
  await page.getByText(email, { exact: true }).waitFor();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/login");
  await page.getByRole("link", { name: "Continue as a guest" }).click();
  await page.waitForURL("**/analyze");
  await page.getByRole("button", { name: "Choose a video" }).waitFor();

  console.log("Auth smoke passed: signup, sign-in, sign-out, session revocation, origin checks and guest access.");
} finally {
  await browser?.close();
  if (server.exitCode === null && server.signalCode === null) server.kill();
  await stopped;
  await rm(directory, { force: true, recursive: true });
}
