import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const blocked of [false, true]) {
    const p = await browser.newPage({
      viewport: { width: 360, height: 740 },
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript((blocked) => {
      if (blocked) {
        for (const name of ["localStorage", "indexedDB"])
          Object.defineProperty(window, name, {
            get() {
              throw new DOMException("blocked", "SecurityError");
            },
          });
      } else {
        localStorage.settings = "{";
        localStorage.queue = "bad";
      }
    }, blocked);
    await p.goto(process.env.GAME_URL || "http://localhost:5173/");
    const click = (id) => p.locator('[data-id="' + id + '"]').click();
    await click("Play");
    await p.locator("#variant").selectOption("Coin Rush");
    await click("Start");
    await click("Skip");
    await p
      .locator("#timers")
      .getByText(/Coin Rush/)
      .waitFor();
    await p.locator("#pause").click();
    await click("Resume");
    await p.locator("#pause").click();
    await click("Home");
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
