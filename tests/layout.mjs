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
