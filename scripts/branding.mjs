import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.goto("http://localhost:5173");
  await page.waitForSelector(".title");
  await page.waitForTimeout(850);
  await page.addStyleTag({
    content:
      ".dock,#mute,.balance{display:none}.title{left:6%;top:16%;font-size:106px}",
  });
  await page.screenshot({ path: "public/og-image.png" });
  for (const size of [192, 512]) {
    const png = await page.evaluate((s) => {
      const c = document.createElement("canvas");
      c.width = c.height = s;
      const ctx = c.getContext("2d");
      ctx.scale(s / 512, s / 512);
      ctx.fillStyle = "#0c2a43";
      ctx.fillRect(0, 0, 512, 512);
      ctx.translate(256, 256);
      ctx.rotate(-0.16);
      ctx.fillStyle = "#ffbc1a";
      ctx.beginPath();
      ctx.arc(0, 0, 182, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.font = "italic 1000 260px system-ui";
      ctx.lineWidth = 24;
      ctx.strokeStyle = "#0d2740";
      ctx.strokeText("R", -8, 92);
      ctx.fillStyle = "white";
      ctx.fillText("R", -8, 92);
      return c.toDataURL().split(",")[1];
    }, size);
    await writeFile("public/icon-" + size + ".png", Buffer.from(png, "base64"));
  }
} finally {
  await browser.close();
}
