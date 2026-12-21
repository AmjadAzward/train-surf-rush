import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height, language] of [
    [390, 780, "en"],
    [320, 568, "ta"],
    [640, 320, "si"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.addInitScript(
      (language) => (localStorage.settings = JSON.stringify({ language })),
      language,
    );
    await page.goto("http://localhost:5173/?debug=1");
    await page.locator("[data-id=Missions]").click();
    assert.equal(await page.locator(".medal").count(), 33);
    assert.equal(await page.locator(".earned").count(), 0);
    await page.locator("[data-id=Home]").click();
    await page.evaluate(async () => {
      const { profile } = await import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/game/progress.ts")).name
      );
      Object.assign(profile, {
        xp: 625,
        slides: 12,
        distance: 820,
        total: 67,
        runs: 10,
        near: 2,
        streak: 3,
        words: 1,
      });
    });
    await page.locator("[data-id=Missions]").click();
    await page.waitForTimeout(450);
    assert.equal(await page.locator(".earned").count(), 15);
    assert.equal(await page.locator(".goal").count(), 3);
    await page.locator("#debug").evaluate((el) => (el.hidden = true));
    await page.screenshot({ path: "/tmp/missions-" + language + ".png" });
    assert.ok(
      await page
        .locator(".mission-board")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await page.locator("[data-id=Badges]").click();
    await page.locator(".medal").first().waitFor();
    await page.screenshot({ path: "/tmp/achievements-" + language + ".png" });
    assert.ok(
      await page
        .locator(".mission-scroll:visible")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await page.locator(".medal").last().scrollIntoViewIfNeeded();
    assert.ok(
      await page
        .locator(".medal")
        .last()
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <=
            document.querySelector("[data-id=Home]").getBoundingClientRect()
              .top,
        ),
    );
    await page.locator("[data-id=Goals]").click();
    await page.locator(".goal").first().waitFor();
    await page.locator("[data-id=Home]").click();
    await page.close();
  }
} finally {
  await browser.close();
}
