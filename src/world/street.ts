import { glow } from "../render/light";
import { curve, part } from "../render/view";
import { tuk } from "./threeWheeler";
import { stall } from "./island";
import {
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";

const smooth = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};
const shirts = [0xe85539, 0x128873, 0x447fd3, 0x962863, 0xffb632];

// Use distance to play the same curbside encounter during a run and its replay.
// Positive s is ahead of the runner. Traffic heads toward the camera.
export function stopPose(s: number) {
  const approach = Math.max(0, s - 31),
    departure = Math.max(0, 10 - s);
  const boarding = smooth((29 - s) / 17);
  const sit = smooth((19 - s) / 7);
  const car = s + 0.012 * approach ** 2 - 0.018 * departure ** 2;
  const x = 5.96 - 0.5 * (smooth(approach / 16) + smooth(departure / 13));
  return {
    car,
    x,
    boarding,
    sit,
    passengerX: 7.82 * (1 - boarding) + (x + 0.39) * boarding,
    passengerS: car + 0.68 * sit + 0.24 - (1 - boarding) * (1.66 + car - s),
  };
}

function pedestrian(
  x: number,
  s: number,
  id: number,
  phase: number,
  walk: number,
  dir = 1,
  sit = 0,
  step = 0,
  hail = 0,
  drink = false,
) {
  const skin = id % 2 ? 0x975032 : 0xb76942,
    shirt = shirts[id % shirts.length],
    trousers = id % 3 ? 0x21334c : 0x582747;
  const stride = Math.sin(phase) * walk;
  x += 0.032 * stride;
  const ground = 0.105 + 0.31 * step;
  // Duck under the canopy while stepping up, then settle on the rear bench.
  const duck = step * (1 - sit);
  const hip =
    ground +
    0.82 +
    0.037 * walk * Math.cos(phase) ** 2 -
    0.38 * sit -
    0.45 * duck;
  const shoulder = hip + 0.49;
  const z = s - dir * 0.05;
  // The legs bend forward into the footwell as the passenger settles.
  function limb(
    px: number,
    ay: number,
    az: number,
    by: number,
    bz: number,
    w: number,
    color: number,
  ) {
    part(
      px,
      (ay + by) / 2,
      (az + bz) / 2,
      w,
      Math.hypot(by - ay, bz - az) + w * 0.62,
      w,
      color,
      6,
      0,
      -Math.atan2(bz - az, by - ay),
    );
  }
  part(x, hip + 0.23, z, 0.47, 0.65, 0.33, shirt, 1);
  part(x, hip + 0.095, z, 0.435, 0.31, 0.33, shirt, 2);
  part(x, shoulder + 0.056, z, 0.16, 0.21, 0.16, skin, 2);
  if (s < 16) {
    part(x, shoulder + 0.19, z - dir * 0.029, 0.252, 0.253, 0.249, skin, 1);
    part(x, shoulder + 0.24, z - dir * 0.161, 0.054, 0.083, 0.066, skin, 1);
    part(x, shoulder + 0.181, z - dir * 0.147, 0.088, 0.014, 0.022, 0x662e22);
    part(x, hip + 0.058, z, 0.445, 0.042, 0.339, 0x302632, 2);
  }
  part(x, shoulder + 0.267, z, 0.318, 0.391, 0.332, skin, 1);
  part(x, shoulder + 0.378, z + dir * 0.034, 0.35, 0.223, 0.343, 0x211a22, 1);
  if (id % 2)
    part(x, shoulder + 0.315, z + dir * 0.177, 0.19, 0.216, 0.19, 0x211a22, 1);
  for (const k of [-1, 1]) {
    // Linear stance cancels forward travel. Swing eases over the planted foot.
    const swing = Math.max(0, k * Math.cos(phase)) * walk;
    const reach =
      k *
      walk *
      (Math.cos(phase) * k > 0
        ? Math.sin(phase)
        : (2 * Math.asin(Math.sin(phase))) / Math.PI);
    const leg = x + k * 0.113 - 0.032 * stride,
      ankleS = s - dir * (reach * 0.32 + sit * 0.43);
    const ankle = ground + 0.071 + 0.135 * swing * swing;
    const dy = hip - ankle,
      dz = ankleS - s;
    const length = Math.hypot(dy, dz);
    const flex =
      Math.sqrt(Math.max(0, 0.415 ** 2 - length ** 2 * 0.25)) /
      Math.max(0.01, length);
    const kneeS = (s + ankleS) / 2 - dir * dy * flex;
    const kneeY = (hip + ankle) / 2 - dir * dz * flex;
    limb(leg, hip, s, kneeY, kneeS, 0.202, trousers);
    limb(leg, kneeY, kneeS, ankle, ankleS, 0.149, trousers);
    part(leg, ankle, ankleS - dir * 0.049, 0.169, 0.121, 0.285, 0x322427, 1);
    const raised = k < 0 ? hail : 0;
    const arm = x + k * 0.258,
      elbowY = shoulder - 0.25 + 0.31 * raised,
      elbowS = z + dir * (k * stride * 0.14 - 0.04);
    const handY = elbowY - 0.21 + 0.49 * raised + (drink && k < 0 ? 0.29 : 0);
    const handS = elbowS + dir * (k * stride * 0.073 - 0.18);
    limb(arm, shoulder, z, elbowY, elbowS, 0.143, shirt);
    limb(arm, elbowY, elbowS, handY, handS, 0.102, skin);
    part(arm, handY, handS, 0.11, 0.13, 0.115, skin, 1);
    part(
      x + k * 0.062,
      shoulder + 0.28,
      z - dir * 0.155,
      0.028,
      0.032,
      0.024,
      0x201921,
      1,
    );
    if (drink && k < 0) {
      part(
        arm,
        handY + 0.076,
        handS - dir * 0.076,
        0.25,
        0.28,
        0.24,
        0xff940d,
        1,
      );
      part(
        arm,
        handY + 0.224,
        handS - dir * 0.076,
        0.142,
        0.04,
        0.141,
        0xffedbc,
        2,
      );
      part(
        arm,
        handY + 0.307,
        handS - dir * 0.076,
        0.018,
        0.19,
        0.019,
        0xf8ffec,
        2,
        -0.22,
      );
    }
  }
}

export const signs = new Group();
let signCount = 0;
export function resetSigns() {
  signCount = 0;
  for (const sign of signs.children) sign.visible = false;
}
function coconutSign(x: number, s: number) {
  let sign = signs.children[signCount++];
  if (!sign) {
    const first = signs.children[0];
    if (first) sign = first.clone();
    else {
      const canvas = new OffscreenCanvas(512, 128);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#064634";
      ctx.fillRect(0, 0, 512, 128);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#ffc044";
      ctx.strokeRect(6, 6, 500, 116);
      ctx.fillStyle = "#ffac14";
      ctx.beginPath();
      ctx.ellipse(63, 70, 34, 39, 0.27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff3c3";
      ctx.fillRect(49, 29, 29, 9);
      ctx.fillRect(63, 14, 5, 21);
      ctx.font = "900 55px sans-serif";
      ctx.fillText("KING COCONUT", 111, 84, 375);
      const map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      sign = new Mesh(
        new PlaneGeometry(3, 0.75),
        new MeshBasicMaterial({ map, side: DoubleSide }),
      );
    }
    signs.add(sign);
  }
  sign.visible = true;
  sign.position.set(x + curve(s), 3.39, -s);
  sign.rotation.y = -0.32 - Math.atan((curve(s + 1) - curve(s - 1)) / 2);
}
export function disposeSigns() {
  const mesh = signs.children[0] as
    Mesh<PlaneGeometry, MeshBasicMaterial> | undefined;
  mesh?.geometry.dispose();
  mesh?.material.map?.dispose();
  mesh?.material.dispose();
}
export function street(i: number, s: number, d: number) {
  if (s > 56 || s < -8) return;
  const block = Math.floor(i / 6),
    slot = i % 6;
  const vehicle = (x: number, z: number, c: number) => {
    if (z < 30 && z > 0)
      for (const k of [-1, 1]) {
        glow(x + curve(z) + k * 0.41, 0.88, z - 1.47, 0.82, 0xffedbd);
        if (slot === 4 && s > 10 && s < 25)
          glow(x + curve(z) + k * 0.65, 0.81, z + 1.38, 0.91, 0xff3524);
      }
    tuk(
      x + curve(z),
      z,
      -Math.atan((curve(z + 1) - curve(z - 1)) / 2),
      c,
      s - z,
    );
  };
  // The station platform replaces the road immediately beyond segment 31.
  if (slot === 1 && i !== 31) {
    vehicle(
      5.14,
      s + 0.32 * (s - 12),
      [0xffbf12, 0xce2a34, 0x189762][block % 3],
    );
  }
  if (slot === 4) {
    const { car, x, boarding, sit, passengerX, passengerS } = stopPose(s);
    vehicle(x, car, block % 2 ? 0xffb918 : 0x148562);
    if (car >= -6 && s < 46) {
      const step = smooth((boarding - 0.44) / 0.29);
      pedestrian(
        passengerX,
        passengerS,
        block + 1,
        boarding * 13,
        Math.sin(boarding * Math.PI) * (1 - step),
        1,
        sit,
        step,
        (1 - smooth(boarding * 5)) * (0.88 + 0.12 * Math.sin(d * 0.58)),
      );
    }
    // A second fare waits behind the pickup point.
    pedestrian(
      7.73,
      s + 2.26,
      block + 3,
      0,
      0,
      1,
      0,
      0,
      0.48 + 0.38 * Math.sin(d * 0.36),
    );
  }
  if (slot === 2) {
    stall(9.6, s, 0.105, d);
    coconutSign(9.6, s - 1.13);
    for (const k of [-1, 1])
      part(9.6 + k, 2.89, s - 1.13, 0.071, 0.91, 0.064, 0x51311f);
    pedestrian(9.08, s - 1.97, block + 2, 0, 0, -1, 0, 0, 0, true);
    for (let n = 0; n < 6; n++) {
      const h = 1.36 + n * 0.092;
      part(
        10.47 + 0.14 * Math.sin(n * 2.4),
        h,
        s - 0.51 + 0.14 * Math.cos(n * 2.4),
        0.32,
        0.36,
        0.33,
        n % 2 ? 0xffb224 : 0xf88511,
        1,
      );
    }
  }
  if (slot === 0 || slot === 3 || slot === 5) {
    const dir = slot === 3 ? -1 : 1;
    const offset = dir * (s - 16) * 0.082;
    pedestrian(
      7.65,
      s + offset,
      block * 3 + slot,
      d * ((0.082 * Math.PI) / 0.64) + block,
      1,
      dir,
    );
  }
}
