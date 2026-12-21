import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({ viewport: { width: 480, height: 300 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://localhost:5173/?debug=1");
  await p.locator(".title").waitFor();
  const pic = await p.evaluate(async () => {
    const mod = async (name) =>
      import(
        performance
          .getEntriesByType("resource")
          .find((r) => r.name.includes("/src/" + name + ".ts")).name
      );
    const { draw, gl, cam, scene, gameplay, curve } = await mod("render/view");
    const { Run } = await mod("game/run");
    const { stopPose } = await mod("world/street");
    for (let s = 44; s >= -3; s -= 0.125) {
      const pose = stopPose(s);
      if (
        pose.boarding > 0 &&
        pose.boarding < 1 &&
        Math.abs(pose.car - s) > 0.001
      )
        throw Error("Tuk moved during boarding");
      if (pose.sit === 1 && Math.abs(pose.passengerS - pose.car - 0.92) > 0.001)
        throw Error("Passenger left seat");
      if (pose.boarding === 0 && Math.abs(pose.passengerX - 7.82) > 0.001)
        throw Error("Waiting passenger moved with traffic");
      if (pose.x < 4.6 || pose.x > 6.1) throw Error("Tuk outside road");
    }
    const g = new Run(12);
    gameplay(true);
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = 900;
    const ctx = c.getContext("2d");
    for (const [i, d] of [0, 9, 2, 11, 15, 25].entries()) {
      g.d = d;
      draw(g);
      if (i > 0) {
        const s = (i === 1 ? 16 : 32) - d;
        cam.position.set(3.15 + curve(s - 6), 2.27, 6 - s);
        cam.lookAt((i === 1 ? 9.45 : 6.7) + curve(s), 1.4, -s);
        cam.fov = 40;
        if (i >= 2) {
          cam.position.set(9.02 + curve(s - 3), 1.6, 3 - s);
          cam.lookAt(6.43 + curve(s), 1.4, -s);
          cam.fov = 52;
        }
        cam.updateProjectionMatrix();
        gl.render(scene, cam);
      }
      ctx.drawImage(gl.domElement, (i % 2) * 480, Math.floor(i / 2) * 300);
    }
    return c.toDataURL().split(",")[1];
  });
  if (errors.length) throw Error(errors.join());
  await writeFile("/tmp/street.png", Buffer.from(pic, "base64"));
} finally {
  await b.close();
}
