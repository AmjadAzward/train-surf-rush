import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
  await page.goto("http://localhost:5173/?debug=1");
  await page.locator(".title").waitFor();
  const errors = await page.evaluate(async () => {
    const mod = (name) =>
      import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/" + name + ".ts")).name
      );
    const { Run } = await mod("game/run"),
      { cam, draw, cameraMode, gameplay } = await mod("render/view"),
      { quality } = await mod("render/quality");
    quality.reduced = false;
    const run = new Run(12);
    run.x = 1.75;
    run.lean = 0.6;
    const errors = [];
    for (const distance of [0.8, 1.4]) {
      quality.camera = distance;
      for (const fly of [false, true]) {
        gameplay(fly);
        run.tick = fly ? 53.99 : 137;
        run.d = run.tick / 4;
        cameraMode.fly = fly;
        cameraMode.boarding = fly ? -1 : 4.99;
        draw(run);
        const position = cam.position.clone(),
          rotation = cam.quaternion.clone();
        cameraMode.fly = false;
        cameraMode.boarding = -1;
        draw(run);
        errors.push(
          position.distanceTo(cam.position),
          rotation.angleTo(cam.quaternion),
        );
      }
    }
    return errors;
  });
  assert.ok(Math.max(...errors) < 0.0001, JSON.stringify(errors));
} finally {
  await browser.close();
}
