import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({
    viewport: { width: 360, height: 740 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(
    () =>
      (localStorage.settings = JSON.stringify({
        quality: "Low",
        tutorial: false,
      })),
  );
  await p.goto(process.env.GAME_URL || "http://localhost:5173/");
  const button = (id) => p.locator('[data-id="' + id + '"]');
  const click = (id) => button(id).click();
  await click("Missions");
  await click("Passport");
  await click("Spin");
  assert.ok(await button("Spin").isDisabled());
  await p.waitForTimeout(1700);
  await p.screenshot({ path: "/tmp/spin.png" });
  await click("Home");
  await click("Scores");
  await click("Cup");
  await p.waitForTimeout(450);
  await p.screenshot({ path: "/tmp/cup.png" });
  await click("Start");
  await p.waitForFunction(
    () => document.querySelector("#special")?.disabled === false,
  );
  await click("Special");
  assert.equal(await p.locator("#special").count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
