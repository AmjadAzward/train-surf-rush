import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 740 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(
    () =>
      (localStorage.settings = JSON.stringify({
        tutorial: false,
        quality: "Low",
      })),
  );
  await page.goto("http://localhost:5173/?debug=1");
  await page.locator(".title").waitFor();
  const button = (id) => page.locator('[data-id="' + id + '"]');
  const click = (id) => button(id).click();
  await page.evaluate(async () => {
    const mod = (name) =>
      import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/" + name + ".ts")).name
      );
    const { Run } = await mod("game/run");
    const step = Run.prototype.step;
    Run.prototype.step = function () {
      step.call(this);
      if (this.tick === 60) {
        this.d = 180;
        this.pickups = 20;
        this.coins = 20;
        this.landedTricks = 1;
        this.dead = true;
      }
    };
  });
  await click("Play");
  await click("Start");
  await page.locator("#ticket:not(:empty)").waitFor({ timeout: 20000 });

  await button("Retry").waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "/tmp/ticket-screen.png" });
  assert.equal(await page.locator(".ticket-strip .earned").count(), 1);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
