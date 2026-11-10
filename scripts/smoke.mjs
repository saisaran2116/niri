import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.BOWLER_TEST_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const shown = (selector) => page.getByText(selector, { exact: false }).first().waitFor();

try {
  await page.goto(base);
  await page.getByRole("heading", { name: /The delivery, frame by frame/ }).waitFor();
  if (process.env.BOWLER_SCREENSHOT_DIR) await page.screenshot({ path: `${process.env.BOWLER_SCREENSHOT_DIR}/bowler-home.png` });
  await page.getByRole("link", { name: "Try an example" }).click();
  await page.getByRole("button", { name: "Play clip" }).waitFor();
  await page.getByLabel("Playback speed").selectOption("0.5");
  assert.equal(await page.locator("video").evaluate((video) => video.playbackRate), 0.5);
  await shown("Practice example");
  await shown("Inconclusive");
  assert.equal(await page.getByLabel("Bowling arm").inputValue(), "left");
  assert.equal(await page.locator('svg[aria-label^="Projected elbow angle"]').count(), 0);
  await page.getByRole("button", { name: "Go to arm horizontal at 3.470s" }).click();
  await shown("3.470s /");
  const keyboard = page.getByRole("group", { name: "Clip keyboard controls" });
  await keyboard.press("ArrowRight");
  await shown("3.490s /");
  await keyboard.press("ArrowLeft");
  await shown("3.470s /");
  await keyboard.press("Space");
  await page.getByRole("button", { name: "Pause clip" }).waitFor();
  await keyboard.press("Space");
  await page.getByRole("button", { name: "Play clip" }).waitFor();
  await page.getByRole("link", { name: "Go to player check-in" }).click();
  await page.getByLabel("Current pain during bowling?").selectOption("yes");
  await shown("Seek review from a qualified sports clinician");
  assert.equal(await page.getByText("Coach cue:", { exact: false }).count(), 0);
  await page.getByLabel("Deliveries · last 7 days").fill("45");
  await page.getByLabel("Deliveries · previous 7 days").fill("30");
  await shown("15 more deliveries");

  const coachButton = page.getByRole("button", { name: "Preview coach report" });
  const coachSheet = page.locator(".coach-sheet");
  await coachButton.click();
  await coachSheet.getByRole("heading", { name: "Coach report" }).waitFor();
  await page.waitForFunction(() => {
    const images = [...document.querySelectorAll(".coach-sheet img")];
    return images.length === 2 && images.every((image) => image.complete && image.naturalWidth > 0);
  });
  const privateSection = coachSheet.getByRole("region", { name: "Player check-in in report" });
  assert.equal(await privateSection.count(), 0);
  assert.match(await coachSheet.innerText(), /Front-foot placement/);
  await page.getByLabel("Include player check-in").check();
  assert.match(await privateSection.innerText(), /Pain during bowling Yes/);
  await page.getByLabel("Include player check-in").uncheck();
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.getByRole("navigation", { name: "Main navigation" }).isVisible(), false);
  assert.equal(await coachSheet.isVisible(), true);
  const pdf = await page.pdf({ format: "A4", printBackground: true });
  assert.equal([...pdf.toString("latin1").matchAll(/\/Type \/Page\b/g)].length, 1);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Back to review" }).click();
  assert.equal(await page.getByLabel("Current pain during bowling?").inputValue(), "yes");

  const file = page.getByLabel("Delivery clip file");
  await file.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("bad") });
  await shown("Choose an MP4, WebM or MOV video.");
  await file.setInputFiles({ name: "broken.mp4", mimeType: "video/mp4", buffer: Buffer.from("bad") });
  await shown("unsupported or unreadable");
  await file.setInputFiles("public/media/example.mp4");
  await page.getByRole("button", { name: "Play clip" }).waitFor();
  assert.equal(await page.getByLabel("Current pain during bowling?").inputValue(), "");
  assert.equal(await page.getByRole("button", { name: /Go to arm horizontal/ }).count(), 0);
  await shown("Last 7 days: unknown");

  const timeline = page.getByLabel("Clip timeline");
  const mark = page.getByRole("button", { name: "Mark joints here" });
  async function at(time) {
    await timeline.fill(time.toString());
    await page.waitForFunction((target) => {
      const clip = document.querySelector("video");
      return clip && !clip.seeking && Math.abs(clip.currentTime - target) < 0.002;
    }, time);
  }
  async function joints(time, degrees) {
    await at(time);
    await mark.click();
    const overlay = page.getByRole("button", { name: /^Place shoulder/ });
    const bounds = await overlay.boundingBox();
    assert.ok(bounds);
    const x = bounds.x + bounds.width * 0.48;
    const y = bounds.y + bounds.height * 0.48;
    const r = bounds.width * 0.18;
    const angle = degrees * Math.PI / 180;
    for (const [dx, dy] of [[r, 0], [0, 0], [r * Math.cos(angle), r * Math.sin(angle)]]) {
      await page.mouse.click(x + dx, y + dy);
    }
  }

  await at(1.2);
  await page.getByRole("button", { name: "Mark arm horizontal here" }).click();
  await at(1);
  await page.getByRole("button", { name: "Mark ball release here" }).click();
  await shown("Ball release must come after arm horizontal");
  await page.getByRole("button", { name: "Replace arm horizontal here" }).click();
  await at(1.2);
  await page.getByRole("button", { name: "Replace ball release here" }).click();

  // The coordinates are test inputs to the editor, separate from the bundled review.
  await joints(1, 165);
  await joints(1.1, 170);
  await joints(1.2, 175);
  await page.getByLabel("Stationary side view", { exact: false }).check();
  await page.getByLabel("Bowling shoulder, elbow", { exact: false }).check();
  await page.getByLabel("Arm horizontal and ball release both identifiable").check();
  await shown("No clear concern observed in this clip");
  await page.getByRole("button", { name: /Bent · 1\.000s/ }).click();
  await shown("1.000s /");
  await page.getByRole("link", { name: "Continue to check-in" }).click();
  await coachButton.click();
  await coachSheet.getByRole("img", { name: "Projected elbow angle at the marked frames" }).waitFor();
  assert.match(await coachSheet.innerText(), /Bent arm/);
  assert.match(await coachSheet.innerText(), /Straighter arm/);
  await page.getByRole("button", { name: "Back to review" }).click();

  if (process.env.BOWLER_RIGHT_ARM_CLIP) {
    await file.setInputFiles(process.env.BOWLER_RIGHT_ARM_CLIP);
    await page.getByRole("button", { name: "Play clip" }).waitFor();
    assert.equal(await page.getByLabel("Bowling arm").inputValue(), "right");
    await at(1);
    await page.getByRole("button", { name: "Mark arm horizontal here" }).click();
    await shown("Inconclusive");
  }

  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of ["/", "/analyze?example=1", "/guide"]) {
    await page.goto(base + route);
    await page.getByRole("main").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${route} overflows on mobile`);
    if (process.env.BOWLER_SCREENSHOT_DIR) await page.screenshot({ path: `${process.env.BOWLER_SCREENSHOT_DIR}/bowler-mobile-${route.split("?")[0].slice(1) || "home"}.png` });
  }
  assert.equal(await page.getByRole("link", { name: "ICC Illegal Bowling Actions", exact: false }).count(), 1);
  assert.deepEqual(errors, []);
  console.log("Browser smoke passed: example, unreadable inputs, manual evidence, pain, workload and three mobile routes.");
} finally {
  await browser.close();
}
