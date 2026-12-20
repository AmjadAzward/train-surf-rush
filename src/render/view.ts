import { dome, lights, glow } from "./light";
import { pickups } from "../world/pickups";
import { profile, palette } from "../game/progress";
import { quality } from "./quality";
import { world } from "../world/scenery";
import {
  Scene,
  Sphere,
  Vector3,
  PerspectiveCamera,
  WebGLRenderer,
  InstancedMesh,
  BoxGeometry,
  SphereGeometry,
  CylinderGeometry,
  MeshLambertMaterial,
  DirectionalLight,
  HemisphereLight,
  Fog,
  Color,
  Object3D,
} from "three";
import { hazard } from "../world/hazards";
import { runner, inspector } from "./runner";
import { Run } from "../game/run";

export const scene = new Scene(),
  cam = new PerspectiveCamera(61, 0.5, 0.1, 180);
export let gl: WebGLRenderer;
let playing = false;
export function initialize(canvas: HTMLCanvasElement | OffscreenCanvas) {
  gl = new WebGLRenderer({
    canvas,
    powerPreference: "high-performance",
    antialias: false,
  });
  if (typeof window !== "undefined") {
    document.body.prepend(gl.domElement);
    window.onresize = () => resize();
    resize();
    gl.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      window.dispatchEvent(new Event("blur"));
      document.querySelector("main")!.textContent =
        "Graphics interrupted. Restoring…";
    });
    gl.domElement.addEventListener("webglcontextrestored", () =>
      location.reload(),
    );
  }
}
export function gameplay(active: boolean) {
  if (playing !== active) {
    playing = active;
    resize();
  }
}
export function resize(width = innerWidth, height = innerHeight) {
  if (!gl) return;
  gl.setPixelRatio(
    playing && quality.tier === 4 ? Math.min(devicePixelRatio, 2) : 1,
  );
  gl.setSize(width, height, false);
  cam.aspect = width / height;
  cam.updateProjectionMatrix();
}
const sun = new DirectionalLight(0xffedce, 2);
sun.position.set(-5, 9, -4);
scene.add(sun, new HemisphereLight(0xfffaff, 0xffbaa0, 1.7));
export const sky = new Color(0x73d7eb),
  fog = new Fog(0xffe3b6, 22, 107);
const gradient = dome(sky, fog.color);
scene.add(gradient, lights);
scene.background = sky;
scene.fog = fog;
const mat = new MeshLambertMaterial({ flatShading: true }),
  tmp = new Object3D(),
  color = new Color();
const batches = [
  new InstancedMesh(new BoxGeometry(), mat, 5000),
  new InstancedMesh(new SphereGeometry(0.5, 8, 6), mat, 2000),
  new InstancedMesh(new CylinderGeometry(0.5, 0.5, 1, 10), mat, 1000),
];
for (const b of batches) {
  b.setColorAt(0, color);
  b.count = 0;
  b.boundingSphere = new Sphere(new Vector3(0, 0, -45), 155);
  scene.add(b);
}
let bend = 0;
export function curve(s: number) {
  return bend * s * s;
}
export function part(
  x: number,
  y: number,
  s: number,
  w: number,
  h: number,
  d: number,
  c: number,
  k = 0,
  r = 0,
  a = 0,
  t = 0,
) {
  if (
    quality.tier >= 2 &&
    s > 0 &&
    s < 50 &&
    (c === 0xffab00 ||
      c === 0xffb228 ||
      c === 0xff4578 ||
      c === 0xffbd11 ||
      c === 0xffd345)
  )
    glow(x + curve(s), y, s - 0.35, 1.9, c);
  const b = batches[k],
    i = b.count++;
  tmp.position.set(x + curve(s), y, -s);
  tmp.rotation.set(a, t - 2 * bend * s, r);
  tmp.scale.set(w, h, d);
  tmp.updateMatrix();
  b.setMatrixAt(i, tmp.matrix);
  b.setColorAt(
    i,
    color.setHex(quality.colorblind && c === 0xea4824 ? 0x6454ff : c),
  );
}
export const cameraMode = { photo: false, clip: false };
export function draw(g: Run, dist = g.d, ghost?: Run) {
  bend = Math.sin(dist * 0.009 + 0.6) * 0.003;
  gradient.visible = quality.tier > 0;
  lights.count = 0;
  for (const b of batches) b.count = 0;
  world(dist, quality.tier);
  sun.intensity =
    2 -
    1.25 *
      Math.min(
        1,
        Math.max(0, ((dist % 2304) - 1100) / 52),
        Math.max(0, (2304 - (dist % 2304)) / 52),
      );
  if (!quality.reduced && Math.floor(dist / 384) % 6 === 4 && dist % 96 < 1)
    sun.intensity = 5;
  for (
    let i = 2 * Math.floor((dist - 16) / 32);
    i * 16 < dist + 68 + quality.tier * 8;
    i++
  ) {
    const c = g.chunk(Math.floor((i + 1) / 2)),
      dir = i % 2 === 0 ? 1 : -1;
    const gap = c.gap / 2,
      len = 16 - gap,
      s = i * 16 + 8 - dist + (dir * gap) / 2,
      y = dir > 0 ? c.high : 0;
    if (dir > 0) {
      if (c.at - dist > -0.48) hazard(c, c.at - dist);
      pickups(c, g, dist);
    }
    part(0, y - 1.7, s, 5.4, 3.2, len - 0.1, palette[profile.gear[2]]);
    part(0, y - 0.11, s, 5.6, 0.22, len - 0.05, 0xe7deca);
    for (let side = -1; side <= 1; side += 2) {
      part(side * 2.68, y + 0.015, s, 0.19, 0.06, len - 0.1, 0xf86335);
      part(side * 0.91, y + 0.01, s, 0.045, 0.03, len - 0.1, 0xafaaa3);
      for (let j = -6; j <= 6; j += 2)
        part(side * 2.71, y - 1.3, s + j, 0.1, 1.2, 1.55, 0x163654);
    }
    for (let j = -6; j <= 6; j++)
      part(0, y + 0.018, s + j, 5.1, 0.035, 0.07, 0xc2bab2);
  }
  runner(g);
  inspector(g);
  if (ghost && !ghost.dead)
    runner(ghost, ghost.x, ghost.d - g.d + 1.25, 0x00ffff);

  cam.fov = cameraMode.clip ? 52 : 58 + g.speed * 0.32;
  cam.updateProjectionMatrix();
  const lift = g.power[1] ? Math.min(3, g.power[1] / 15) : g.height;
  cam.position.set(g.x * 0.55, 3.6 + lift, 6);
  cam.lookAt(g.x * 0.35, 1 + lift, -5);
  if (cameraMode.photo) {
    cam.position.set(3.8, 2.45, -3.6);
    cam.lookAt(g.x, 1, 0);
  } else if (!quality.reduced && !cameraMode.clip) {
    cam.rotation.z += bend * 10;
    if (g.chase > 575) cam.position.x += 0.09 * Math.sin(g.tick * 5);
  }
  for (const b of batches) {
    b.instanceMatrix.clearUpdateRanges();
    b.instanceMatrix.addUpdateRange(0, b.count * 16);
    b.instanceMatrix.needsUpdate = true;
    if (b.instanceColor) {
      b.instanceColor.clearUpdateRanges();
      b.instanceColor.addUpdateRange(0, b.count * 3);
      b.instanceColor.needsUpdate = true;
    }
  }
  lights.instanceMatrix.needsUpdate = true;
  lights.instanceColor!.needsUpdate = true;
  gl.render(scene, cam);
}

if (typeof window !== "undefined")
  window.addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      for (const b of batches) {
        b.geometry.dispose();
        b.dispose();
      }
      mat.dispose();
      gradient.geometry.dispose();
      gradient.material.dispose();
      lights.geometry.dispose();
      lights.material.dispose();
      lights.dispose();
      gl?.dispose();
    }
  });
