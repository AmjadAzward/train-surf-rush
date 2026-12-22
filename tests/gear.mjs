import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  for (const [width, height, language] of [
    [390, 780, "en"],
    [320, 568, "ta"],
    [640, 320, "si"],
  ]) {
    const page = await b.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(
      (language) =>
        (localStorage.settings = JSON.stringify({ language, tutorial: false })),
      language,
    );
    await page.goto(process.env.GAME_URL || "http://localhost:5173/");
    const click = (id) => page.locator('[data-id="' + id + '"]').click();
    const shot = async (name) => {
      await page.waitForTimeout(510);
      await page.screenshot({ path: "/tmp/" + name + width + ".png" });
    };
    await click("Play");
    await shot("setupgear");
    await click("Garage");
    await page.locator("#petChoice").selectOption("1");
    await page.locator("#boardChoice").selectOption("1");
    assert.ok(await page.locator("#boardChoice option").last().isDisabled());
    await shot("garage");
    assert.ok(
      await page
        .locator(".garage")
        .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
    );
    await click("ReturnPlay");
    await click("Start");
    await page.locator("#pause").waitFor();
    await shot("boardrun");
    await click("Pause");
    await click("Home");
    await click("Play");
    await click("Garage");
    assert.equal(await page.locator("#boardChoice").inputValue(), "1");
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await b.close();
}
