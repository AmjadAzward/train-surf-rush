import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const [width, height, language] of [
    [320, 568, "si"],
    [640, 320, "ta"],
    [390, 780, "en"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.addInitScript((language) => {
      localStorage.settings = JSON.stringify({ language });
    }, language);
    await page.goto("http://localhost:5173/");
    await page.locator(".title").waitFor();
    await page.waitForTimeout(850);
    await page.screenshot({ path: "/tmp/train-" + language + ".png" });
    for (const size of [
      { width, height },
      { width: 640, height: 320 },
      { width: 820, height: 620 },
    ]) {
      await page.setViewportSize(size);
      await page.locator(".dock button").evaluateAll((buttons) => {
        const rects = buttons.map((button) => button.getBoundingClientRect());
        buttons.forEach((button, i) => {
          const r = rects[i];
          if (
            button.scrollWidth > button.clientWidth + 1 ||
            r.bottom + 8 > innerHeight ||
            r.top < 0
          )
            throw Error(
              "Clipped button " + button.dataset.id + " at " + innerWidth,
            );
          for (const other of rects) {
            if (
              other.top > r.top &&
              other.left < r.right &&
              other.right > r.left &&
              other.top - r.bottom < 12
            )
              throw Error(
                "Insufficient raised edge clearance below " + button.dataset.id,
              );
          }
        });
      });
    }
    await page.setViewportSize({ width, height });
    for (const id of [
      "Settings",
      "Missions",
      "Shop",
      "Journey",
      "Daily",
      "Ghost",
      "Scores",
    ]) {
      await page.locator('[data-id="' + id + '"]').click({ timeout: 2500 });
      await page.locator("[data-id=Home]").click({ timeout: 2500 });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
