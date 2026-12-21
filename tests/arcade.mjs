import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height, language, variant] of [
    [390, 780, "en", "Midnight Express"],
    [320, 568, "ta", "Coin Rush"],
    [640, 320, "si", "Monsoon Madness"],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(
      (language) =>
        (localStorage.settings = JSON.stringify({
          language,
          tutorial: false,
          quality: "Low",
        })),
      language,
    );
    await p.goto(process.env.GAME_URL || "http://localhost:5173/");
    const click = (id) => p.locator('[data-id="' + id + '"]').click();
    await click("Play");
    assert.equal(await p.locator("#variant option").count(), 8);
    await p.locator("#variant").selectOption(variant);
    await p.waitForTimeout(500);
    await p.screenshot({ path: "/tmp/arcade" + width + ".png" });
    assert.ok(
      await p.locator(".setup").evaluate((e) => e.scrollWidth <= e.clientWidth),
    );
    await click("Start");
    await p.locator("#timers").getByText(/./).first().waitFor();
    await p.waitForTimeout(700);
    await p.screenshot({ path: "/tmp/run" + width + ".png" });
    await p.locator("#pause").click();
    await click("Resume");
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
