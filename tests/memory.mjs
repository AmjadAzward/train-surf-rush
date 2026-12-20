import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  const cdp = await page.context().newCDPSession(page);
  await page.addInitScript(() => {
    localStorage.settings = JSON.stringify({ tutorial: false, mute: true });
  });
  await page.goto("http://localhost:5173/?debug=1");
  await page.locator("[data-id=Play]").click();
  await page.locator("[data-id=Start]").click();
  const readings = [];
  for (let i = 0; i < 50; i++) {
    await page.evaluate(async () => {
      const click = (id) =>
        document.querySelector('[data-id="' + id + '"]').click();
      click("Pause");
      click("Retry");
      await new Promise(requestAnimationFrame);
    });
    if (i % 10 === 9) {
      await cdp.send("HeapProfiler.collectGarbage");
      readings.push((await cdp.send("Runtime.getHeapUsage")).usedSize);
    }
  }
  console.log(readings);
  if (readings[4] > readings[0] + 2000000)
    throw Error("Retained heap grew by over 2MB");
} finally {
  await browser.close();
}
