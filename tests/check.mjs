import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:5173/?debug=1");
  await page.waitForTimeout(1600);
  if (errors.length) throw Error(errors.join());
  console.log(await page.locator("#debug").textContent());
  await page.screenshot({ path: "/tmp/train" + process.argv[2] + ".png" });
} finally {
  await browser.close();
}
