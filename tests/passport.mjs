import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  for (const [width, height, language] of [
    [390, 780, "en"],
    [320, 568, "ta"],
    [640, 320, "si"],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(8000);
    await p.addInitScript(
      (lang) =>
        (localStorage.settings = JSON.stringify({
          language: lang,
          tutorial: false,
        })),
      language,
    );
    await p.goto("http://localhost:5173/?debug=1");
    await p.locator(".title").waitFor();
    await p.evaluate(async () => {
      document.querySelector("#debug").hidden = true;
      const mod = async (n) =>
        import(
          performance
            .getEntriesByType("resource")
            .find((r) => r.name.includes("/src/" + n + ".ts")).name
        );
      const { profile } = await mod("game/progress"),
        { encode } = await mod("replay/race"),
        { Run } = await mod("game/run");
      Object.assign(profile, {
        coins: 400,
        boxes: 1,
        stamps: document.documentElement.lang === "si" ? 63 : 7,
      });
      localStorage.personalBest = encode(new Run(2));
    });
    const click = (id) => p.locator('[data-id="' + id + '"]').click();
    await click("Missions");
    await click("Passport");
    await p.waitForTimeout(440);
    await p.screenshot({ path: "/tmp/passport-" + language + ".png" });
    assert.equal(
      await p.locator(".stamped").count(),
      language === "si" ? 6 : 3,
    );
    if (language === "si") {
      await click("Prize0");
      assert.ok(await p.locator('[data-id="Prize0"]').isDisabled());
    }
    assert.ok(
      await p
        .locator("#passport")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await click("Album1");
    assert.equal(await p.locator(".stamps > div").count(), 6);
    assert.ok(await p.locator('[data-id="Prize1"]').isDisabled());
    await click("Album2");
    assert.ok(
      await p
        .locator("#passport")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await click("Box");
    assert.ok(await p.locator('[data-id="Box"]').isDisabled());
    await click("Home");
    await click("Shop");
    await click("buy12");
    await click("buy14");
    await click("Home");
    await click("Ghost");
    await click("BestRace");
    assert.equal(await p.locator("#gear0").inputValue(), "12");
    assert.equal(await p.locator("#gear2").inputValue(), "14");
    await click("Home");
    await click("Daily");
    await p.waitForTimeout(410);
    await p.screenshot({ path: "/tmp/newdaily-" + language + ".png" });
    await click("Start");
    await p.locator("#timers div").first().waitFor();
    await p.close();
  }
} finally {
  await b.close();
}
