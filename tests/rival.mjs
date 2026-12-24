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
    document.querySelector("#debug").hidden = true;
    const { Rival } = await import(
      performance
        .getEntriesByType("resource")
        .find((e) => e.name.includes("/src/game/rival.ts")).name
    );
    window.courses = [];
    const step = Rival.prototype.advance;
    Rival.prototype.advance = function () {
      if (!this.tick) window.courses.push([this.seed, this.tier]);
      step.call(this);
    };
  });
  await click("Play");
  await page.locator("#variant").selectOption("Rival Rush");
  await page.waitForTimeout(460);
  assert.match(await page.locator("#objective").innerText(), /384/);
  await click("Division1");
  assert.equal(await button("Division1").getAttribute("aria-pressed"), "true");
  await page.screenshot({ path: "/tmp/league.png" });
  await click("Start");
  if (await button("Skip").count()) await click("Skip");
  await page.locator("#timers .fork").waitFor({ timeout: 20000 });
  assert.match(await page.locator("#timers").innerText(), /Rival/);
  await page.screenshot({ path: "/tmp/rival.png" });
  await page.keyboard.press("p");
  await button("Resume").waitFor();
  await click("Resume");
  await button("Retry").waitFor({ timeout: 65000 });
  assert.match(await page.locator(".finish").innerText(), /Rival ·/);
  assert.equal(await button("Revive").count(), 0);
  assert.match(await button("Retry").innerText(), /Rematch/i);
  await click("Retry");
  if (await button("Skip").count()) await click("Skip");
  await page.locator("#timers .versus").waitFor({ timeout: 20000 });
  const courses = await page.evaluate(() => window.courses);
  assert.equal(courses.length, 2);
  assert.equal(courses[0][1], 1);
  assert.deepEqual(courses[0], courses[1]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
