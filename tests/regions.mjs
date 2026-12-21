import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 650 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:5173/?debug=1");
  await page.locator(".title").waitFor();
  const data = await page.evaluate(async () => {
    const { draw, gl } = await import(
      performance
        .getEntriesByType("resource")
        .find((r) => r.name.includes("/src/render/view.ts")).name
    );
    const { mapsLoaded, maps } = await import(
      performance
        .getEntriesByType("resource")
        .find((r) => r.name.includes("/src/render/maps.ts")).name
    );
    await mapsLoaded;
    for (const [name, texture] of Object.entries(maps))
      if (!texture.value.image?.width) throw Error("Missing texture " + name);
    const { Run } = await import("/src/game/run.ts");
    const c = document.createElement("canvas");
    c.width = 810;
    c.height = 648;
    const ctx = c.getContext("2d");
    for (let i = 0; i < 6; i++) {
      const g = new Run(333);
      g.d = 384 * i + 135;
      g.lastCoin = Math.floor(g.d / 2);
      draw(g);
      ctx.drawImage(
        gl.domElement,
        (i % 3) * 270,
        Math.floor(i / 3) * 324,
        270,
        324,
      );
      if (gl.info.render.calls > 120) throw Error("Draw call budget exceeded");
    }
    return c.toDataURL().split(",")[1];
  });
  const { writeFile } = await import("node:fs/promises");
  await writeFile("/tmp/train-regions.png", Buffer.from(data, "base64"));
  if (errors.length) throw Error(errors.join());
} finally {
  await browser.close();
}
