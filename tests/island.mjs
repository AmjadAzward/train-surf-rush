import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:5173/?debug=1");
  await page.locator(".title").waitFor();
  const result = await page.evaluate(async () => {
    const mod = async (name) =>
      import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/" + name + ".ts")).name
      );
    const { draw, gl, gameplay } = await mod("render/view");
    const { Run } = await mod("game/run");
    const { profile } = await mod("game/progress");
    const { hud, updateHud } = await mod("ui/hud");
    const ui = document.querySelector("main");
    ui.innerHTML = hud;
    gameplay(true);
    const c = document.createElement("canvas");
    c.width = 1170;
    c.height = 780;
    const ctx = c.getContext("2d");
    const names = [];
    for (let i = 0; i < 6; i++) {
      const g = new Run(12);
      g.d = i * 384 + 253;
      updateHud(g, 0);
      const sign = document.getElementById("stop");
      names.push(sign.hidden ? null : sign.textContent);
      if (i >= 3) continue;
      profile.gear[0] = i;
      g.d = [10, 250, 878][i];
      g.tick = 150;
      g.lastCoin = Math.floor(g.d / 2);
      draw(g);
      ctx.drawImage(gl.domElement, i * 390, 0);
      if (gl.info.render.calls > 120) throw Error("Draw call budget exceeded");
    }
    return { image: c.toDataURL().split(",")[1], names };
  });
  assert.deepEqual(errors, []);
  assert.equal(result.names[3], null);
  for (const name of result.names.filter(Boolean)) {
    assert.match(name, /[\u0d80-\u0dff]/);
    assert.match(name, /[\u0b80-\u0bff]/);
    assert.match(name, /[A-Z]/);
  }
  await writeFile("/tmp/island.png", Buffer.from(result.image, "base64"));
  console.log(result.names);
} finally {
  await browser.close();
}
