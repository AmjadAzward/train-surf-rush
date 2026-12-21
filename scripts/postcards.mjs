// Capture in-game scenes on the local development server.
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 640, height: 384 } });
  await p.goto("http://localhost:5173/?debug=1");
  await p.locator(".title").waitFor();
  const images = await p.evaluate(async () => {
    const mod = async (n) =>
      import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/" + n + ".ts")).name
      );
    const { Run } = await mod("game/run"),
      { draw, gl, cam, scene } = await mod("render/view"),
      { quality } = await mod("render/quality");
    await (
      await mod("render/maps")
    ).mapsLoaded;
    const g = new Run(12);
    return [
      [25, 0, -10, 5, -22],
      [490, 9, 5, 2, 10],
      [975, 22, 5, 2.6, 9],
      [1210, 30, -1, 2, -2],
      [1614, 17, 3, 3, 18],
      [2011, 40, -4, 3, 2],
    ].map(([d, t, x, y, aim]) => {
      g.d = d;
      g.tick = t * 60;
      g.lastCoin = Math.floor(d / 2);
      quality.tier = 3;
      draw(g);
      cam.position.set(x, y, 4);
      cam.lookAt(aim, 1, -19);
      gl.render(scene, cam);
      return gl.domElement.toDataURL("image/webp", 0.85).split(",")[1];
    });
  });
  for (const [i, img] of images.entries())
    await writeFile("public/line-" + i + ".webp", Buffer.from(img, "base64"));
} finally {
  await browser.close();
}
