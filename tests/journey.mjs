import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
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
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(
      (language) =>
        (localStorage.settings = JSON.stringify({ language, tutorial: false })),
      language,
    );
    page.setDefaultTimeout(12000);
    await page.goto(process.env.GAME_URL || "http://localhost:5173/");
    const click = (id) => page.locator('[data-id="' + id + '"]').click();
    const snap = async (name) => {
      await page.waitForTimeout(460);
      await page.screenshot({ path: "/tmp/" + name + width + ".png" });
    };
    await page.locator(".title").waitFor();
    await snap("boarding");
    await click("Journey");
    await snap("map");
    const overlapping = await page
      .locator(".isle button")
      .evaluateAll((btns) =>
        btns
          .map((e) => e.getBoundingClientRect())
          .some((a, i, all) =>
            all.some(
              (b, j) =>
                j !== i &&
                a.left < b.right &&
                a.right > b.left &&
                a.top < b.bottom &&
                a.bottom > b.top,
            ),
          ),
      );
    assert.ok(!overlapping, "Map overlap at " + width);
    await click("Stages");
    assert.equal(await page.locator(".stages button").count(), 12);
    await click("Island");
    await click("stop5");
    assert.equal(await page.locator(".depart button").count(), 0);
    await click("stop0");
    await click("trip2");
    await click("Home");
    await click("Scores");
    await click("Profile");
    await click("avatar2");
    await page.locator("#decal").selectOption("2");
    await snap("profile");
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      click("Export"),
    ]);
    assert.equal(file.suggestedFilename(), "island-line.json");
    if (width === 390) {
      await click("avatar1");
      page.once("dialog", (d) => d.accept());
      const buffer = await readFile(await file.path());
      await Promise.all([
        page.waitForEvent("load"),
        page
          .locator("#saveFile")
          .setInputFiles({
            name: "save.json",
            mimeType: "application/json",
            buffer,
          }),
      ]);
      await click("Scores");
      await click("Profile");
      assert.equal(
        await page.locator('[data-id="avatar2"]').getAttribute("aria-pressed"),
        "true",
      );
    }
    await click("Home");
    await click("Settings");
    await page.locator("#camera").fill("1.2");
    await page.locator("#saver").check();
    await click("Controls");
    await page.locator("#tiltGain").fill("1.5");
    await click("Home");
    await click("Journey");
    await click("trip1");
    await click("Start");
    await page.locator("#route").getByText(/384/).waitFor();
    await snap("tour");
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
