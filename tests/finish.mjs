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
    const { profile } = await mod("game/progress");
    profile.boost = 2;
    profile.equip = 3;
    const step = Run.prototype.step;
    // Advance to the last few ticks without waiting a minute in software WebGL.
    Run.prototype.step = function () {
      if (this.variant === "Coin Rush" && this.tick === 0) this.tick = 3595;
      if (this.variant === "One Life" && this.tick === 20) {
        this.d = 31.9;
        this.x = (this.lane = this.chunk(1).lane) * 1.75;
      }
      step.call(this);
    };
  });
  await click("Play");
  await page.locator("#variant").selectOption("One Life");
  assert.equal(await page.locator("#gear4").inputValue(), "-1");
  await click("Start");
  await button("Clip").waitFor({ timeout: 15000 });
  assert.equal(await button("Revive").count(), 0);
  await click("Highlight");
  await button("Home").waitFor();
  await click("Home");
  await click("Play");
  await page.locator("#variant").selectOption("Coin Rush");
  assert.equal(await page.locator("#gear4").inputValue(), "3");
  await click("Start");
  await button("Retry").waitFor();
  assert.equal(await button("Clip").count(), 0);
  assert.equal(await button("Revive").count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
