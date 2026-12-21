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
    [1280, 800, "en"],
  ]) {
    const p = await browser.newPage({ viewport: { width, height } });
    p.setDefaultTimeout(5000);
    await p.addInitScript(
      (language) => (localStorage.settings = JSON.stringify({ language })),
      language,
    );
    await p.goto("http://localhost:5173/");
    const click = (id) => p.locator('[data-id="' + id + '"]').click();
    for (const id of ["Scores", "Settings"]) {
      await click(id);
      await p.waitForTimeout(450);
      await p.screenshot({ path: "/tmp/" + id + width + ".png" });
      assert.ok(
        await p
          .locator(".menu-page")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      );
      if (id === "Scores") {
        await click("Badges");
        assert.equal(await p.locator(".medal:visible").count(), 33);
        await click("Records");
        await p.locator("#nickname").fill("Nila");
        await p.locator("#nickname").blur();
        await click("Home");
        await click(id);
        assert.equal(await p.locator("#nickname").inputValue(), "Nila");
      } else {
        assert.ok(await p.locator("#tilt").isVisible());
        await p.locator("#quality").selectOption("Low");
        await p.locator("#reduced").check();
        await click("Controls");
        await p.locator("#haptics").click();
        await click("Audio");
        await p.locator("#music").fill("0.67");
        assert.equal(
          await p.locator('output[for="music"]').textContent(),
          "67%",
        );
        const saved = await p.evaluate(() => JSON.parse(localStorage.settings));
        assert.equal(saved.music, 0.67);
        assert.equal(saved.reduced, true);
        assert.equal(saved.quality, "Low");
      }
      await click("Home");
    }
    await p.close();
  }
} finally {
  await browser.close();
}
