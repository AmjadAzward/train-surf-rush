import { deck, companion } from "./gear";
import { boarding, smooth } from "../world/boarding";
import { express } from "../world/express";
import { rainAt } from "../game/weather";
import { rain } from "../world/festivities";
import { rainFloor } from "../game/modes";
import { daylight } from "./daylight";
import { signs, resetSigns, disposeSigns } from "../world/street";
import { maps, loadMaps, disposeMaps } from "./maps";
import { fleet, resetFleet, disposeFleet } from "../world/threeWheeler";
import { grain, surfaceLighting } from "./surfaces";
import { track, passingTrain, chassis } from "../world/railway";
import { dome, lights, glow } from "./light";
import { pickups } from "../world/pickups";
import { profile, palette } from "../game/progress";
import { quality, renderScale } from "./quality";
import { world } from "../world/scenery";
import {
  Scene,
  Sphere,
  Matrix4,
  Vector3,
  PerspectiveCamera,
  WebGLRenderer,
  InstancedMesh,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  BoxGeometry,
  SphereGeometry,
  LatheGeometry,
  Vector2,
  CylinderGeometry,
  MeshLambertMaterial,
  ShaderMaterial,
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
function deviceScale() {
  return typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
}
export function initialize(canvas: HTMLCanvasElement | OffscreenCanvas) {
  loadMaps();
  gl = new WebGLRenderer({
    canvas,
    powerPreference: "high-performance",
    antialias:
      deviceScale() <= 1.5 &&
      (quality.mode === "High" ||
        (quality.tier >= 3 &&
          typeof window !== "undefined" &&
          innerWidth * innerHeight < 600000)),
  });
  gl.shadowMap.enabled = true;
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
export function resize(
  width = innerWidth,
  height = innerHeight,
  dpr = deviceScale(),
) {
  if (!gl) return;
  const scale = renderScale(width, height, dpr, playing);
  if (
    gl.getPixelRatio() !== scale ||
    gl.domElement.width !== Math.floor(width * scale) ||
    gl.domElement.height !== Math.floor(height * scale)
  )
    gl.setDrawingBufferSize(width, height, scale);
  cam.aspect = width / height;
  cam.updateProjectionMatrix();
}
const sun = new DirectionalLight(0xffddaa, 2);
sun.position.set(-9, 14, -18);
sun.target.position.set(0, 0, -8);
scene.add(sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -14,
  right: 14,
  top: 14,
  bottom: -14,
  near: 0.5,
  far: 46,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.026;
sun.shadow.bias = -0.00032;
sun.shadow.radius = 2;
const fill = new HemisphereLight(0xdfefff, 0xb38772, 1.53);
const sunsetLight = new Color(0xff9951),
  moonlight = new Color(0x97caff);
scene.add(sun, fill);
export const sky = new Color(0x73d7eb),
  fog = new Fog(0xffe3b6, 22, 107);
const gradient = dome(sky, fog.color);
// Draw the expensive sky only where opaque geometry has left a visible pixel.
gradient.renderOrder = 10;
scene.add(gradient, lights, fleet, signs);
scene.background = sky;
scene.fog = fog;
const mat = new MeshLambertMaterial({ flatShading: false }),
  tmp = new Object3D(),
  color = new Color();
// Soft contact shade on the roof, without per-frame shadow maps.
const shade = { value: new Vector3() },
  wetness = { value: 0 },
  lamps = { value: new Vector3() },
  darkness = { value: 0 },
  tide = { value: 0 };
mat.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, maps);
  shader.uniforms.grain = { value: grain };
  shader.uniforms.foot = shade;
  shader.uniforms.tide = tide;
  shader.uniforms.darkness = darkness;
  shader.uniforms.solarHeight = gradient.material.uniforms.solarHeight;
  shader.uniforms.reflectedSky = { value: sky };
  shader.uniforms.wetness = wetness;
  shader.uniforms.lamps = lamps;
  shader.vertexShader =
    "attribute float finishId; flat varying float surfaceId; varying vec3 pos,localPoint; varying vec2 panel; varying float leaf;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
surfaceId=finishId;
pos=(instanceMatrix*vec4(transformed,1.)).xyz;
vec3 dimensions=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
localPoint=transformed*dimensions;
panel=vec2(-1.);
if(finishId==1. && normal.y>.9)
 panel=(.5-abs(transformed.xz))*dimensions.xz;
leaf=float(dimensions.x>1.8 && instanceColor.g>instanceColor.r*1.25 && instanceColor.g>instanceColor.b);
`,
    );
  shader.fragmentShader =
    "flat varying float surfaceId; uniform sampler2D metalPhoto,gravelPhoto,grassPhoto,brickPhoto; uniform sampler2D grain; varying vec3 localPoint; varying vec2 panel; varying float leaf; uniform float solarHeight,wetness,tide,darkness; uniform vec3 lamps,reflectedSky; uniform vec3 foot; varying vec3 pos;\n" +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
${surfaceLighting}
// One repeating pool per trackside light, without a point light per post.
if(darkness>0. && pos.y<3.9 && pos.y>-.5 && pos.z>-65. && lamps.z>0.){
 vec2 offset=vec2(pos.x-lamps.y*pos.z*pos.z-2.75,mod(lamps.x-pos.z+8.,16.)-8.);
 float falloff=1.-smoothstep(0.,23.,dot(offset,offset));
 outgoingLight+=(outgoingLight+.06)*vec3(1.8,.88,.21)*falloff*darkness;
}
if(wetness>0. && abs(pos.y)<.18 && abs(normal.y)>.4){
 float ripple=texture(grain,localPoint.xz*vec2(1.1,.17)).r;
 float sheen=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
 vec3 reflected=mix(reflectedSky,vec3(.45,.5,.55),.38*(1.-darkness));
 vec2 lightUV=vec2(pos.x-lamps.y*pos.z*pos.z-2.75+(ripple-.5)*.48,mod(lamps.x-pos.z+8.,16.)-8.);
 float streak=1.-smoothstep(.0,1.,dot(lightUV*lightUV,vec2(1.7,.045)));
 reflected+=vec3(2.4,1.2,.29)*streak*darkness*lamps.z;
 outgoingLight=mix(outgoingLight,outgoingLight*.68+reflected*sheen*ripple,wetness);
}
if(abs(pos.y-foot.y)<.065){
vec2 delta=pos.xz-foot.xz;
float contact=1.-smoothstep(.12,.79,length(delta*vec2(1.,1.22)));
float footprint=1.-smoothstep(.06,.5,length(vec2(delta.x-.38*delta.y,delta.y*.36-.22)));
outgoingLight*=1.-.49*contact-.27*footprint;
}
if(abs(pos.y+4.5)<.01 && tide>0.){
vec2 waterUV=vec2(pos.x, pos.z-tide);
float wave=texture(grain,waterUV*vec2(.05,.28)+tide*.0015).r;
float swell=texture(grain,waterUV*vec2(.013,.055)-tide*.002).r;
float sparkle=smoothstep(.64,.79,wave*.68+swell*.32);
vec3 sight=inverseTransformDirection(-vViewPosition,viewMatrix);
float reflection=pow(1.-abs(sight.y),3.);
outgoingLight=mix(outgoingLight*(.38+wave*.9),mix(vec3(.64,.79,.84),vec3(.055,.106,.21),darkness),reflection*.69);
// Align the broken reflection with the celestial disc in the sky shader.
vec2 glint=vec2(sight.x+.152+(wave-.5)*.31,sight.y+.106+.084*solarHeight+.14*darkness);
float path=exp(-dot(glint*glint,vec2(72.,9.)));
vec3 disc=mix(vec3(1.,.51+.36*solarHeight,.21+.33*solarHeight),vec3(.25,.43,.76),darkness);
outgoingLight+=disc*(.06+sparkle*1.6)*(.12+path)*(1.-.85*wetness);
}
#include <opaque_fragment>`,
    );
};
// Low uses vertex lighting and fog, leaving just the foot shadow per pixel.
const simple = new ShaderMaterial({
  uniforms: {
    foot: shade,
    haze: { value: fog.color },
    range: { value: new Vector3() },
    sunlight: { value: 1 },
    night: { value: 0 },
    sunTint: { value: new Color() },
  },
  vertexShader: `
 uniform float sunlight,night; uniform vec3 sunTint;
 uniform vec3 range,haze;
 varying vec3 tint,point;
 void main(){
  mat3 basis=mat3(instanceMatrix);
  vec3 n=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
  float direct=max(0.,dot(n,normalize(vec3(-9.,14.,-10.))));
  vec3 ambient=mix(vec3(.45,.24,.17),vec3(.74,.86,1.),n.y*.5+.5);
  vec3 lit=instanceColor*(ambient*mix(vec3(1.53),vec3(.55,.76,1.),night)+sunTint*sunlight*direct)*.31831;
  vec4 world=instanceMatrix*vec4(position,1.);
  point=world.xyz;
  vec4 mv=modelViewMatrix*world;
  tint=mix(lit,haze,smoothstep(range.x,range.y,-mv.z));
  gl_Position=projectionMatrix*mv;
 }`,
  fragmentShader: `
 uniform vec3 foot;
 varying vec3 tint,point;
 void main(){
  vec3 delta=point-foot;
  float shadow=1.-smoothstep(.01,.64,dot(delta.xz,delta.xz)+delta.y*delta.y*50.);
  gl_FragColor=vec4(tint*(1.-.55*shadow),1.);
  #include <colorspace_fragment>
 }`,
});
// A separate irregular canopy mesh keeps foliage detail out of the character rig.
function canopy(cols: number, rows: number) {
  const crown = new SphereGeometry(0.5, cols, rows);
  const points = crown.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i);
    const scale =
      1 +
      0.17 * Math.sin(19 * x + 7 * y) * Math.cos(23 * z + 3 * x) +
      0.09 * Math.sin(46 * y + 12 * z);
    points.setXYZ(i, x * scale, y * scale, z * scale);
  }
  crown.computeVertexNormals();
  return crown;
}
const batches: InstancedMesh[] = [
  new InstancedMesh(new BoxGeometry(), mat, 5000),
  new InstancedMesh(new SphereGeometry(0.5, 16, 12), mat, 2000),
  new InstancedMesh(new CylinderGeometry(0.5, 0.5, 1, 20), mat, 1000),
  new InstancedMesh(canopy(14, 10), mat, 600),
  new InstancedMesh(new SphereGeometry(0.5, 7, 5), mat, 2000),
  new InstancedMesh(canopy(8, 6), mat, 600),
  // Rounded muscle profile, narrowing toward the ankle or wrist at +Y.
  new InstancedMesh(
    new LatheGeometry(
      [
        new Vector2(0, -0.5),
        new Vector2(0.38, -0.43),
        new Vector2(0.5, -0.24),
        new Vector2(0.46, 0.03),
        new Vector2(0.34, 0.34),
        new Vector2(0.29, 0.45),
        new Vector2(0, 0.5),
      ],
      12,
    ),
    mat,
    256,
  ),
];
const finishes = batches.map((b) => {
  const attr = new InstancedBufferAttribute(
    new Uint8Array(b.instanceMatrix.count),
    1,
  );
  b.geometry.setAttribute("finishId", attr);
  return attr;
});
for (const b of batches) {
  b.castShadow = b.receiveShadow = b !== batches[4] && b !== batches[5];
  b.instanceMatrix.setUsage(DynamicDrawUsage);
  b.setColorAt(0, color);
  b.instanceColor!.setUsage(DynamicDrawUsage);
  b.count = 0;
  b.boundingSphere = new Sphere(new Vector3(0, 0, -45), 155);
  scene.add(b);
}
// Rotate each assembled obstacle around a common centre so decals stay flush on curves.
let bend = 0,
  anchored = false,
  anchor = 0,
  cos = 1,
  sin = 0;
function placeHazard(c: ReturnType<Run["chunk"]>, s: number) {
  anchor = s;
  cos = Math.cos(2 * bend * s);
  sin = Math.sin(2 * bend * s);
  anchored = true;
  hazard(c, s);
  anchored = false;
}

export function curve(s: number) {
  return bend * s * s;
}
// Use the chord between the two ends of each span. Adjacent spans
// meet at identical coordinates even on the outside of a tight bend.
export function railBox(
  x: number,
  y: number,
  s: number,
  w: number,
  h: number,
  len: number,
  c: number,
  center = s,
  span = len,
  finish = 0,
) {
  const b = batches[0],
    i = b.count++;
  finishes[0].setX(i, finish);
  // Child parts use their parent carriage's chord, not independent tangents.
  const slope = 2 * bend * center;
  const offset = curve(center) + curve(span * 0.5) + (s - center) * slope;
  tmp.matrix.set(
    w,
    0,
    -slope * len,
    x + offset,
    0,
    h,
    0,
    y,
    0,
    0,
    len,
    -s,
    0,
    0,
    0,
    1,
  );
  b.setMatrixAt(i, tmp.matrix);
  b.setColorAt(i, color.setHex(c));
}
// Conservative camera envelope leaves room for lane changes and camera roll.
// Keep shadow casters, railway assemblies and photo-mode scenery intact.
let cullSides = false,
  viewSlope = 1;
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
  finish = 0,
) {
  if (cullSides && !anchored && y > -3 && Math.abs(x) > 3) {
    const radius = (w + h + d) * 0.55;
    if (
      s + radius < -7 ||
      Math.abs(x + curve(s)) >
        2.25 + radius + viewSlope * Math.max(0, s + 8 + radius)
    )
      return;
  }
  if (
    quality.tier >= 2 &&
    s > 0 &&
    s < 50 &&
    (c === 0xffab00 || c === 0xffb228 || c === 0xffd345)
  )
    glow(x + curve(s), y, s - 0.35, 1.9, c);
  // Keep the runner and near props smooth. Distant details share simpler meshes.
  let batch = k === 6 && (s > 15 || quality.tier < 2) ? 4 : k;
  if (k === 1) {
    const foliage =
      w >= 1.8 && h >= 1.4 && d >= 1.8 && ((c >> 8) & 255) > (c >> 16) * 1.25;
    const distant = s > (quality.tier >= 3 ? 17 : 9) || s < -5;
    if (foliage) batch = distant || quality.tier < 2 ? 5 : 3;
    else if (
      distant ||
      Math.max(w, h, d) < 0.19 ||
      (quality.tier < 2 && Math.abs(x) > 3)
    )
      batch = 4;
  }
  const b = batches[batch],
    i = b.count++;
  if (k === 0) finishes[0].setX(i, finish);
  if (!anchored && a === 0 && r === 0) {
    // Direct yaw-only matrix for upright props, without a quaternion round trip.
    const angle = t - 2 * bend * s,
      sn = Math.sin(angle),
      cs = Math.cos(angle);
    tmp.matrix.set(
      cs * w,
      0,
      sn * d,
      x + curve(s),
      0,
      h,
      0,
      y,
      -sn * w,
      0,
      cs * d,
      -s,
      0,
      0,
      0,
      1,
    );
  } else {
    if (anchored) {
      tmp.position.set(
        curve(anchor) + x * cos + (s - anchor) * sin,
        y,
        -anchor + x * sin - (s - anchor) * cos,
      );
      tmp.rotation.set(a, t - 2 * bend * anchor, r, "YXZ");
    } else {
      tmp.position.set(x + curve(s), y, -s);
      tmp.rotation.set(a, t - 2 * bend * s, r, "XYZ");
    }
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
  }
  if (rotating) tmp.matrix.premultiply(trickPose);
  b.setMatrixAt(i, tmp.matrix);
  b.setColorAt(
    i,
    color.setHex(quality.colorblind && c === 0xea4824 ? 0x6454ff : c),
  );
}
const trickPose = new Matrix4(),
  pivot = new Matrix4();
let rotating = false;
function drawRider(g: Run, x: number, s = 0, color?: number) {
  if (g.trick && !quality.reduced) {
    const y = g.height + g.y + 1.15;
    const elapsed = g.tick - g.trickStart;
    const angle = Math.PI * 2 * smooth(elapsed / Math.max(1, elapsed + g.jump));
    trickPose.makeTranslation(x, y, -s);
    trickPose.multiply(
      g.trick === 2
        ? pivot.makeRotationX(angle)
        : pivot.makeRotationY(angle * g.trick),
    );
    trickPose.multiply(pivot.makeTranslation(-x, -y, s));
    rotating = true;
  }
  if (g.dead && cameraMode.crash > 0) {
    const fall = smooth(cameraMode.crash);
    const y = g.height + g.y;
    trickPose.makeTranslation(
      x + 0.26 * fall,
      y + 1.1 - 0.74 * fall,
      -s - 0.36 * fall,
    );
    trickPose.multiply(pivot.makeRotationX(-fall * 1.45));
    trickPose.multiply(pivot.makeTranslation(-x, -y - 1.1, s));
    rotating = true;
  }
  if (g.board && !g.flight && !g.wall) deck(g, x, s);
  runner(g, x, s, color);
  rotating = false;
}
const followRotation = cam.quaternion.clone();
export const cameraMode = {
  crash: 0,
  boarding: -1,
  fly: false,
  photo: false,
  clip: false,
};
function lateralOffset(g: Run, wall = Math.sin((Math.PI * g.wall) / 48)) {
  return g.routeX + (g.wallSide * 3.48 - g.x) * wall;
}
export function draw(g: Run, dist = g.d, ghost?: Run, rival?: Run) {
  const opening = cameraMode.boarding;
  cullSides = opening < 0 && quality.tier < 3 && !cameraMode.photo;
  viewSlope = cam.aspect * 0.82 + 0.085;
  const forkProgress = Math.max(
    0,
    Math.min(1, (dist - g.forkStart - 48) / 192),
  );
  const turn =
    g.fork *
    Math.sin(Math.PI * 2 * forkProgress) *
    Math.sin(Math.PI * forkProgress);
  bend =
    Math.sin(dist * 0.009 + 0.6) * (0.003 - 0.002 * Math.abs(turn)) +
    0.002 * turn;
  gl.shadowMap.enabled = quality.tier >= 3;
  gradient.visible = quality.tier > 0;
  lights.count = 0;
  for (const b of batches) b.count = 0;
  tide.value = dist % 2304 < 384 && quality.tier >= 2 ? dist : 0;
  resetFleet();
  resetSigns();

  const seconds = g.tick / 60;
  const { night, warmth, height } = daylight(
    g.variant === "Midnight Express" ? 38 : seconds,
  );
  const motion = quality.reduced ? 0 : seconds;
  const wet = Math.max(rainFloor(g.variant, dist), rainAt(g.seed, dist));
  const lightning =
    !quality.reduced && wet > 0.8
      ? Math.max(0, 1 - Math.abs((seconds % 11) - 4) * 3)
      : 0;
  gradient.material.uniforms.wind.value = motion;
  gradient.material.uniforms.rain.value = wet;
  wetness.value = wet;
  sun.intensity =
    2.28 + lightning * 0.85 - 0.46 * wet - 1.28 * night - 0.35 * warmth;
  sun.color.setHex(0xffddaa).lerp(sunsetLight, warmth).lerp(moonlight, night);
  sun.position.y = 8 + 6 * height + 5 * night;
  fill.intensity = 1.53 - 0.54 * night - 0.18 * warmth;
  fill.color.setHex(0xdfefff).lerp(moonlight, night * 0.78);
  gradient.material.uniforms.night.value = night;
  gradient.material.uniforms.solarHeight.value = height;
  simple.uniforms.night.value = night;
  simple.uniforms.sunTint.value.copy(sun.color);
  darkness.value = night;
  lamps.value.set(dist % 16, bend, Math.floor(dist / 384) % 6 === 3 ? 0 : 1);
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
      if (c.at !== g.origin && c.at - dist > -0.72) placeHazard(c, c.at - dist);
      if (opening < 0 || opening > 3.6) pickups(c, g, dist);
    }
    if (dir > 0 && c.gap)
      railBox(0, -3.34, c.at - dist, 0.63, 0.26, c.gap + 0.48, 0x343846);
    chassis(0, s, len - 0.1);
    railBox(
      0,
      (y - 3.31) / 2,
      s,
      5.4,
      3.11 + y,
      len - 0.1,
      palette[profile.gear[2]],
    );
    railBox(0, y - 0.126, s, 5.6, 0.248, len - 0.046, 0x344c5a);
    if (profile.gear[2] >= 13)
      for (const k of [-1, 1]) {
        railBox(
          k * 2.59,
          y + 0.008,
          s,
          0.22,
          0.035,
          len - 0.17,
          profile.gear[2] === 14 ? 0xffcb60 : 0x297ddd,
        );
        railBox(k * 2.711, -0.8, s, 0.06, 0.25, len - 0.21, 0xffda83);
      }
    for (let lane = -1; lane <= 1; lane++) {
      const x = lane * 1.75;
      railBox(
        x,
        y - 0.022,
        s,
        1.721,
        0.061,
        len - 0.15,
        lane === 0 ? 0xc0c8c5 : 0xaebcbf,
        s,
        len - 0.15,
        1,
      );
      if (s < 34 && quality.tier >= 2) {
        for (const side of [-1, 1]) {
          const rib = x + side * 0.58;
          railBox(rib, y + 0.018, s, 0.069, 0.024, len - 0.26, 0x859293);
          railBox(
            rib + 0.012,
            y + 0.032,
            s,
            0.038,
            0.008,
            len - 0.26,
            0xc9d2cf,
          );
        }
      }
      for (let j = -1; j <= 1; j += 2) {
        railBox(
          x + j * 0.754,
          y + 0.009,
          s,
          0.054,
          0.043,
          len - 0.16,
          0x869798,
        );
        railBox(
          x + j * 0.712,
          y + 0.022,
          s,
          0.036,
          0.024,
          len - 0.16,
          0xe1e6dc,
        );
      }
    }
    for (let side = -1; side <= 1; side += 2) {
      railBox(side * 2.68, y + 0.018, s, 0.195, 0.098, len - 0.056, 0xff8d16);
      railBox(side * 2.77, y - 0.092, s, 0.115, 0.24, len - 0.06, 0x243444);
      railBox(side * 2.722, y - 0.446, s, 0.085, 0.127, len - 0.12, 0xffd661);
      if (profile.decal) {
        for (let n = -1; n <= 1; n++)
          part(
            side * 2.38,
            y + 0.062,
            s + n * 0.48,
            0.4,
            0.04,
            0.41,
            profile.decal === 1 ? 0xffdb42 : 0x39fbdf,
            0,
            0,
            0,
            profile.decal === 1 ? 0.78 : n * 0.5,
          );
      }
      for (let j = -6; j <= 6; j += 2) {
        if (s < 22 && s > -9 && (quality.tier >= 2 || opening >= 0)) {
          const x = side * 2.79,
            z = s + j;
          if (j % 4 === 0) {
            part(
              x,
              y - 1.48,
              z,
              0.085,
              0.57,
              0.59,
              i % 3 ? 0x48817f : 0xbe7a42,
              1,
            );
            part(x, y - 1.12, z, 0.116, 0.35, 0.34, 0xbd7b4e, 1);
            part(x, y - 0.98, z, 0.141, 0.16, 0.37, 0x302731, 1);
          }
          railBox(x, y - 1.32, z + 0.68, 0.049, 1.21, 0.062, 0xb5b8a8, s, len);
        }
        railBox(
          side * 2.71,
          y - 1.3,
          s + j,
          0.1,
          1.2,
          1.55,
          0x163654,
          s,
          len - 0.1,
        );
        railBox(
          side * 2.68,
          y + 0.078,
          s + j,
          0.204,
          0.067,
          0.46,
          0x202e41,
          s,
          len - 0.056,
        );
      }
    }
    for (let j = -6; j <= 6; j += 3) {
      railBox(0, y + 0.02, s + j, 5.21, 0.045, 0.052, 0x6d8187, s, len);
      railBox(
        0,
        y + 0.039,
        s + j + 0.047,
        5.18,
        0.035,
        0.035,
        0xeaf4e9,
        s,
        len,
      );
      if (s < 30)
        for (let n = -1; n <= 1; n += 2) {
          railBox(
            n * 2.44,
            y + 0.049,
            s + j,
            0.214,
            0.068,
            0.387,
            0x425665,
            s,
            len,
          );
          railBox(
            n * 2.44,
            y + 0.091,
            s + j,
            0.102,
            0.04,
            0.1,
            0xd3d5ca,
            s,
            len,
          );
        }
    }
  }
  const wall = g.wall ? Math.sin((Math.PI * g.wall) / 48) : 0;
  const offset = lateralOffset(g, wall);
  shade.value.set(g.x + offset, g.height + 0.015, 0);
  drawRider(g, g.x + offset);
  companion(g, g.x + offset);
  inspector(g);
  if (ghost && !ghost.dead)
    drawRider(
      ghost,
      ghost.x + lateralOffset(ghost),
      ghost.d - g.d + 1.25,
      0x00ffff,
    );

  if (rival) drawRider(rival, rival.x, rival.d - g.d, 0xf1424c);
  // Submit near roofs before the ground and scenery for early depth rejection.
  track(dist, quality.tier);
  passingTrain(dist);
  express(dist, g.adventure, g.golden, g.canFork, g.onBranch);
  world(
    dist,
    quality.tier,
    motion,
    night,
    warmth,
    g.seed,
    wet,
    opening >= 0,
    g.origin,
    g.fork,
    g.forkStart,
  );
  if (opening >= 0) boarding(opening, dist);
  if (quality.tier >= 2 && wet > 0.2) {
    for (let j = 0; j < 5; j++) {
      const s = 8 * j + 6 - (dist % 8);
      part(
        j % 2 ? 1.21 : -1.21,
        g.roofAt(dist + s) + 0.019,
        s,
        wet * 0.72,
        0.012,
        wet * 1.52,
        0x7891a1,
        1,
      );
    }
  }
  if (!quality.reduced) rain(motion, wet, quality.tier, offset);
  cam.fov = cameraMode.clip
    ? 52
    : 55 + g.speed * 0.48 + (g.power[4] > 3 ? 4 : 0);
  if (!cameraMode.clip && !quality.reduced) {
    cam.fov += 3 * smooth((g.speed - 19) / 9) - 6 * smooth(cameraMode.crash);
  }
  cam.updateProjectionMatrix();
  const lift = g.flight ? 0.74 * g.flight : g.cameraHeight;
  const drift = quality.reduced || cameraMode.clip ? 0 : 1;
  cam.position.set(
    offset + g.x * 0.62 - g.lean * 0.21 * drift,
    3.68 +
      lift +
      drift *
        (0.018 * Math.sin(g.d * 1.72) +
          0.19 * (g.power[1] ? 0 : g.y) -
          0.32 * Math.min(1, g.slide / 8, (43 - g.slide) / 8)),
    6.16 * quality.camera +
      drift * (0.24 * Math.sin(seconds * 0.85) + 0.16 * g.y),
  );
  const menuDrop =
    !playing && cam.aspect < 1 ? (cam.aspect > 0.55 ? 1.65 : 0.92) : 0;
  cam.lookAt(offset + g.x * 0.35, 1 + lift - menuDrop, -5);
  if (cameraMode.photo) {
    cam.position.set(offset + 3.8, 2.45, -3.6);
    cam.lookAt(offset + g.x, 1, 0);
  } else if (!quality.reduced && !cameraMode.clip) {
    cam.rotation.z += bend * 10 - g.lean * 0.017 + wall * g.wallSide * 0.08;
    if (g.dead) cam.rotation.z += 0.074 * smooth(cameraMode.crash);
    if (g.chase > 575) cam.position.x += 0.048 * Math.sin(g.tick * 0.9);
  }
  if (opening >= 0) {
    const u = smooth((opening - 1.8) / 3.1);
    // Finish on the actual follow pose, including lane changes and camera settings.
    followRotation.copy(cam.quaternion);
    cam.position.set(
      5.95 * (1 - u) + cam.position.x * u,
      -1.27 * (1 - u) + cam.position.y * u + 1.9 * Math.sin(u * Math.PI),
      2.2 * (1 - u) + cam.position.z * u,
    );
    cam.lookAt(3.84 * (1 - u), -1.67 + (2.67 - menuDrop) * u, -3 - 2 * u);
    cam.quaternion.slerp(followRotation, smooth((u - 0.45) / 0.55));
  } else if (
    cameraMode.fly &&
    g.tick < 54 &&
    !quality.reduced &&
    !cameraMode.photo &&
    !cameraMode.clip
  ) {
    const a = 1 - smooth(g.tick / 54);
    followRotation.copy(cam.quaternion);
    cam.position.x += a * 2.15;
    cam.position.y += a * 1.52;
    cam.lookAt(offset + g.x * 0.35, 1 + lift, -5);
    cam.quaternion.slerp(followRotation, 1 - a);
  }
  simple.uniforms.sunlight.value = sun.intensity;
  simple.uniforms.range.value.set(fog.near, fog.far, 0);
  for (const b of batches) {
    b.material = quality.tier === 0 ? simple : mat;
    b.instanceMatrix.clearUpdateRanges();
    b.instanceMatrix.addUpdateRange(0, b.count * 16);
    b.instanceMatrix.needsUpdate = true;
    if (b.instanceColor) {
      b.instanceColor.clearUpdateRanges();
      b.instanceColor.addUpdateRange(0, b.count * 3);
      b.instanceColor.needsUpdate = true;
    }
  }
  finishes[0].clearUpdateRanges();
  finishes[0].addUpdateRange(0, batches[0].count);
  finishes[0].needsUpdate = true;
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
      disposeMaps();
      disposeFleet();
      disposeSigns();
      sun.shadow.dispose();
      grain.dispose();
      simple.dispose();
      mat.dispose();
      gradient.geometry.dispose();
      gradient.material.dispose();
      lights.geometry.dispose();
      lights.material.dispose();
      lights.dispose();
      gl?.dispose();
    }
  });
