import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
  });
  await page.addInitScript(() => {
    localStorage.settings = JSON.stringify({ tutorial: false });
    DeviceOrientationEvent.requestPermission = async () => "denied";
  });
  await page.goto("http://localhost:5173/?debug=1");
  const click = (id) => page.locator('[data-id="' + id + '"]').click();
  await page.locator("#debug").evaluate((e) => (e.hidden = true));
  await click("Settings");
  assert.ok(await page.locator("#tilt").isVisible());
  await page.locator("#tilt").click();
  await page.locator("#tiltStatus").filter({ hasText: "unavailable" }).waitFor();
  assert.equal(await page.locator("#tilt").isChecked(), false);
  await page.evaluate(() => {
    DeviceOrientationEvent.requestPermission = async () => "granted";
  });
  await page.locator("#tilt").click();
  await page.evaluate(() =>
    dispatchEvent(
      new DeviceOrientationEvent("deviceorientation", { beta: 30, gamma: 0 }),
    ),
  );
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage.settings).tilt),
    true,
  );
  await click("Home");
  await click("Play");
  await page.evaluate(async () => {
    const { Run } = await import(
      performance
        .getEntriesByType("resource")
        .find((r) => r.name.includes("/src/game/run.ts")).name
    );
    const act = Run.prototype.act;
    window.moves = [];
    Run.prototype.act = function (a) {
      window.moves.push(a);
      return act.call(this, a);
    };
  });
  await click("Start");
  const lean = () =>
    page.evaluate(() => {
      window.moves = [];
      for (const gamma of [0, 20, 21, 0, -20])
        dispatchEvent(
          new DeviceOrientationEvent("deviceorientation", { beta: 30, gamma }),
        );
      return window.moves;
    });
  assert.deepEqual(await lean(), ["r", "l"]);
  await page.locator("#pause").click();
  assert.deepEqual(await lean(), []);
  await click("Resume");
  assert.deepEqual(await lean(), ["r", "l"]);
} finally {
  await browser.close();
}
