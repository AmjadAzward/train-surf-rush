import { chromium } from "@playwright/test";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 780 },
    deviceScaleFactor: 2,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://localhost:5173/?debug=1");
  await p.locator(".title").waitFor();
  const results = await p.evaluate(async () => {
    const mod = async (name) =>
      import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/" + name + ".ts")).name
      );
    const { draw, gl, gameplay, resize } = await mod("render/view");
    const { Run } = await mod("game/run");
    const { quality } = await mod("render/quality");
    const g = new Run(12);
    g.adventure = true;
    g.rider = 0;
    await (
      await mod("render/maps")
    ).mapsLoaded;
    const results = [];
    for (const tier of [4, 0]) {
      quality.tier = tier;
      gameplay(true);
      resize();
      let tris = 0,
        calls = 0;
      const sample = [];
      for (const d of [
        4, 144, 426, 820, 1192, 1660, 2032, 2240, 12, 177, 459, 876, 1210, 1610,
        2115, 2190,
      ]) {
        g.d = d;
        g.pursuit = d % 384 > 130 ? 270 : 0;
        g.lastCoin = Math.floor(d / 2);
        const start = performance.now();
        draw(g);
        const ctx = gl.getContext();
        ctx.readPixels(
          10,
          10,
          1,
          1,
          ctx.RGBA,
          ctx.UNSIGNED_BYTE,
          new Uint8Array(4),
        );
        sample.push(Math.round(performance.now() - start));
        tris += gl.info.render.triangles;
        calls += gl.info.render.calls;
      }
      results.push({
        tier,
        tris: Math.round(tris / 16),
        calls: calls / 16,
        sample,
        avg: sample.slice(8).reduce((a, b) => a + b) / 8,
      });
    }
    return results;
  });
  console.log(results);
  for (const { tier, tris } of results) {
    if (tris > (tier === 4 ? 225000 : 90000))
      throw Error("Triangle budget exceeded at tier " + tier);
  }
  await p.locator("[data-id=Play]").click();
  await p.locator("[data-id=Start]").click();
  await p.locator("[data-id=Skip]").click();
  await p.locator("#pause").click();
  await p.locator("[data-id=Resume]").waitFor();
  const idle = await p.evaluate(async () => {
    const { gl } = await import(
      performance
        .getEntriesByType("resource")
        .find((r) => r.name.includes("/src/render/view.ts")).name
    );
    const next = () => new Promise(requestAnimationFrame);
    await next();
    await next();
    const first = gl.info.render.frame;
    for (let i = 0; i < 6; i++) await next();
    return gl.info.render.frame - first;
  });
  if (idle !== 0) throw Error("Paused game still rendering");
  if (errors.length) throw Error(errors.join());
} finally {
  await b.close();
}
