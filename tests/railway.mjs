import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:5173/?debug=1");
  await page.locator(".title").waitFor();
  const images = await page.evaluate(async () => {
    const mod = async (name) =>
      import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/" + name + ".ts")).name
      );
    const { draw, gl, cam, scene, gameplay } = await mod("render/view");
    const { Run } = await mod("game/run");
    const { quality } = await mod("render/quality");
    const { railTop, expressX, radius, gaugeHalf } = await mod("world/railway");
    const boxes = scene.children.find(
      (m) => m.geometry?.type === "BoxGeometry",
    );
    const cylinders = scene.children.find(
      (m) => m.geometry?.type === "CylinderGeometry",
    );
    const near = (a, b) => Math.abs(a - b) < 0.0001;
    // Inspect the actual uploaded instance transforms, not just the track constants.
    function checkGeometry() {
      const box = boxes.instanceMatrix.array,
        wheel = cylinders.instanceMatrix.array;
      const spans = new Map();
      for (let n = 0; n < boxes.count * 16; n += 16) {
        if (
          !near(box[n + 13] + box[n + 5] / 2, railTop) ||
          !near(box[n], 0.187)
        )
          continue;
        const z = box[n + 14],
          group = spans.get(z) || [];
        group.push({
          x: box[n + 12],
          slope: box[n + 8] / box[n + 10],
          length: box[n + 10],
        });
        spans.set(z, group);
      }
      const zs = [...spans.keys()].sort((a, b) => a - b);
      if (zs[0] > -100 || zs.at(-1) < 10) throw Error("Short track");
      const lineOffsets = [
        expressX - gaugeHalf,
        expressX + gaugeHalf,
        -gaugeHalf,
        gaugeHalf,
      ];
      for (const [i, z] of zs.entries()) {
        const rails = spans.get(z).sort((a, b) => a.x - b.x);
        if (rails.length !== 4) throw Error("Missing rail");
        for (let k = 0; k < 4; k++) {
          const r = rails[k];
          if (!near(r.x - rails[0].x, lineOffsets[k] - lineOffsets[0]))
            throw Error("Gauge changed");
          if (i) {
            const prev = spans.get(zs[i - 1])[k],
              dz = z - zs[i - 1];
            if (
              dz > (prev.length + r.length) / 2 ||
              !near(prev.x + (prev.slope * dz) / 2, r.x - (r.slope * dz) / 2)
            )
              throw Error("Track seam");
          }
        }
      }
      let main = 0,
        passing = 0;
      for (let n = 0; n < cylinders.count * 16; n += 16) {
        if (
          !near(Math.abs(wheel[n + 1]), radius * 2) ||
          !near(Math.abs(wheel[n + 4]), 0.31)
        )
          continue;
        const z = wheel[n + 14];
        if (z > 11) continue;
        const center = zs.find((v) => Math.abs(v - z) <= 2.001);
        const line = spans
          .get(center)
          ?.findIndex(
            (r) =>
              Math.abs(r.x + (z - center) * r.slope - wheel[n + 12]) < 0.016,
          );
        if (
          line == null ||
          line < 0 ||
          !near(wheel[n + 13] - Math.abs(wheel[n + 1]) / 2, railTop)
        )
          throw Error("Wheel off rail at " + g.d);
        if (line < 2) passing++;
        else main++;
      }
      if (!main || (g.d % 384 === 43 && !passing))
        throw Error("Missing wheel assembly");
      if (
        boxes.count > boxes.instanceMatrix.count ||
        cylinders.count > cylinders.instanceMatrix.count
      )
        throw Error("Instance capacity exceeded");
    }
    const c = document.createElement("canvas");
    c.width = 1280;
    c.height = 1200;
    const ctx = c.getContext("2d");
    gameplay(true);
    const g = new Run(12);
    for (const [i, d] of [7, 31, 43, 817, 1196, 1898].entries()) {
      g.d = d;
      g.lastCoin = Math.floor(d / 2);
      g.tick = 60;
      quality.tier = 4;
      draw(g);
      checkGeometry();
      if (i === 2) {
        cam.position.set(-9.15, -3.02, 4);
        cam.lookAt(-7.7, -3.41, -4);
      }
      if (i === 3) {
        cam.position.set(-9.65, 4.55, 6);
        cam.lookAt(-4, -1.71, -5);
      }
      if (i === 4) {
        cam.position.set(-3.28, 3.7, 6);
        cam.lookAt(-3.28, -0.51, -7);
      }
      if (i === 5) {
        cam.position.set(-5, 8.5, 6);
        cam.lookAt(-4, -1, -5);
      }
      gl.render(scene, cam);
      ctx.drawImage(gl.domElement, (i % 2) * 640, Math.floor(i / 2) * 400);
    }
    for (let zone = 0; zone < 6; zone++)
      for (const distance of [0.02, 43, 103.4, 259.8, 383.9]) {
        g.d = zone * 384 + distance;
        g.lastCoin = Math.floor(g.d / 2);
        quality.tier = distance === 43 ? 4 : 0;
        draw(g);
        checkGeometry();
      }
    return c.toDataURL().split(",")[1];
  });
  assert.deepEqual(errors, []);
  await writeFile("/tmp/railway.png", Buffer.from(images, "base64"));
} finally {
  await browser.close();
}
