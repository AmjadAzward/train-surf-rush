import {
  PlaneGeometry,
  ShaderMaterial,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshPhongMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Model space faces +Z. Bake the rigid pieces into one mesh per finish.
function build() {
  const rubber = 0x101523,
    trim = 0x263341,
    chrome = 0xc7d6dd,
    seat = 0x253846,
    skin = 0xa95d35;
  const paint: BufferGeometry[] = [],
    body: BufferGeometry[] = [],
    glass: BufferGeometry[] = [];
  const tint = new Color();
  let axle = 0;
  function add(g: BufferGeometry, c: number, x = 0, y = 0, z = 0) {
    const geo = g.index ? g.toNonIndexed() : g;
    geo.translate(x, y, z);
    geo.deleteAttribute("uv");
    if (c >= 0)
      geo.setAttribute(
        "axle",
        new Float32BufferAttribute(
          new Float32Array(geo.attributes.position.count).fill(axle),
          1,
        ),
      );
    const colors = new Float32Array(geo.attributes.position.count * 3);
    tint.setHex(c < 0 ? 0xffffff : c);
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
    geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
    (c === -1 ? paint : c === -2 ? glass : body).push(geo);
  }
  function box(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    angle = 0,
  ) {
    add(
      (r
        ? new RoundedBoxGeometry(w, h, d, 1, r)
        : new BoxGeometry(w, h, d)
      ).rotateX(angle),
      c,
      x,
      y,
      z,
    );
  }
  function oval(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    // Small details such as rim bolts only occupy a few pixels on screen.
    const tiny = Math.max(w, h, d) < 0.16;
    add(
      new SphereGeometry(0.5, tiny ? 6 : 12, tiny ? 4 : 8).scale(w, h, d),
      c,
      x,
      y,
      z,
    );
  }
  function rod(c: number, r: number, a: number[], b: number[]) {
    const start = new Vector3().fromArray(a),
      end = new Vector3().fromArray(b),
      axis = end.clone().sub(start);
    const g = new CylinderGeometry(r, r, axis.length(), 10);
    g.rotateX(Math.PI / 2);
    g.lookAt(axis);
    const mid = start.lerp(end, 0.5);
    add(g, c, mid.x, mid.y, mid.z);
  }
  // Horizontal sections wrap the nose and sweep back into the canopy.
  function panel(c: number, rows: number[][]) {
    const points: number[] = [],
      indices: number[] = [];
    rows.forEach(([y, w, z, wrap], j) => {
      for (let i = 0; i <= 24; i++) {
        const u = i / 12 - 1;
        points.push(w * u, y, z - wrap * (0.32 * u * u + 0.68 * u ** 6));
        const p = j * 25 + i;
        if (i && j) indices.push(p - 26, p - 25, p, p - 26, p, p - 1);
      }
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(points, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    add(g, c);
  }
  panel(0x131d27, [
    [0.39, 0.56, 1.17, 0.35],
    [0.5, 0.69, 1.32, 0.48],
    [0.92, 0.79, 1.4, 0.49],
    [1.1, 0.79, 1.39, 0.47],
  ]);
  panel(-1, [
    [1.09, 0.79, 1.395, 0.475],
    [1.29, 0.77, 1.34, 0.42],
  ]);
  panel(-2, [
    [1.28, 0.76, 1.335, 0.415],
    [1.68, 0.74, 1.23, 0.36],
    [1.96, 0.72, 1.1, 0.28],
  ]);
  for (const k of [-1, 1]) {
    box(0x161f2b, k * 0.708, 0.72, 1.02, 0.14, 0.71, 0.38, 0.065);
    box(-1, k * 0.713, 1.17, 0.984, 0.127, 0.205, 0.21, 0.04);
    box(0x161f2b, k * 0.778, 1.46, -0.955, 0.087, 1, 0.74, 0.041);
    box(0x273744, k * 0.812, 0.625, -0.992, 0.066, 0.36, 0.709, 0.03);
    for (let l = 0; l < 4; l++)
      box(rubber, k * 0.85, 0.54 + l * 0.055, -1, 0.013, 0.022, 0.44);
    box(chrome, k * 0.79, 0.52, -0.29, 0.04, 0.03, 0.46);
  }
  box(-1, 0, 2.015, -0.1, 1.69, 0.23, 2.56, 0.114);
  box(0x202734, 0, 1.93, -0.13, 1.7, 0.055, 2.55, 0.026);
  box(trim, 0, 0.36, -0.04, 1.58, 0.18, 2.5, 0.08);
  box(0x151f27, 0, 0.66, -0.98, 1.63, 0.69, 0.79, 0.16);
  box(rubber, 0, 1.43, -1.28, 1.59, 1.06, 0.16, 0.08);
  box(0x304d57, 0, 1.55, -1.18, 1.2, 0.47, 0.06, 0.028);
  box(seat, 0, 0.83, -0.74, 1.37, 0.21, 0.63, 0.095);
  box(seat, 0, 1.15, -1.04, 1.38, 0.66, 0.19, 0.09, -0.13);
  box(seat, 0, 0.72, 0.28, 0.66, 0.19, 0.55, 0.09);
  box(trim, 0, 1.13, 0.03, 0.62, 0.79, 0.16, 0.08);
  box(trim, 0, 1.23, 1.04, 1.31, 0.105, 0.34, 0.05);
  rod(chrome, 0.027, [-0.36, 1.26, 0.82], [0.36, 1.26, 0.82]);
  rod(trim, 0.05, [0, 0.55, 0.92], [0, 1.26, 0.82]);
  // Seated driver with bent elbows and hands on the grips.
  oval(0x1260ac, 0, 1.1, 0.36, 0.59, 0.71, 0.42);
  oval(skin, 0, 1.6, 0.415, 0.35, 0.44, 0.36);
  oval(0x201a20, 0, 1.73, 0.38, 0.38, 0.25, 0.4);
  oval(skin, 0, 1.575, 0.591, 0.058, 0.072, 0.056);
  box(-1, 0, 1.115, 1.408, 0.34, 0.13, 0.026, 0.012);
  for (let i = -2; i <= 2; i++)
    box(rubber, i * 0.052, 1.11, 1.424, 0.03, 0.052, 0.01);
  for (const k of [-1, 1]) {
    rod(-1, 0.041, [k * 0.77, 1.26, 0.91], [k * 0.72, 1.97, 0.81]);
    rod(trim, 0.03, [k * 0.77, 0.43, -0.58], [k * 0.77, 1.95, -0.58]);
    rod(chrome, 0.022, [k * 0.78, 0.45, -0.67], [k * 0.78, 0.45, 0.87]);
    box(rubber, k * 0.79, 0.36, 0.04, 0.18, 0.08, 1.33, 0.035);
    rod(trim, 0.019, [k * 0.755, 1.55, 0.91], [k * 0.96, 1.62, 1.05]);
    box(rubber, k * 0.97, 1.64, 1.05, 0.17, 0.24, 0.095, 0.045);
    oval(skin, k * 0.17, 1.58, 0.404, 0.065, 0.097, 0.08);
    oval(0x271919, k * 0.075, 1.625, 0.576, 0.033, 0.024, 0.025);
    rod(0x1260ac, 0.09, [k * 0.213, 1.29, 0.37], [k * 0.32, 1.09, 0.55]);
    rod(skin, 0.059, [k * 0.32, 1.09, 0.55], [k * 0.29, 1.26, 0.82]);
    oval(skin, k * 0.29, 1.26, 0.83, 0.14, 0.11, 0.13);
    rod(trim, 0.096, [k * 0.15, 0.79, 0.35], [k * 0.22, 0.76, 0.79]);
    rod(trim, 0.09, [k * 0.22, 0.76, 0.79], [k * 0.22, 0.48, 0.86]);
    box(rubber, k * 0.465, 0.875, 1.341, 0.365, 0.293, 0.135, 0.06);
    oval(chrome, k * 0.414, 0.88, 1.41, 0.215, 0.211, 0.093);
    oval(0xfff6cd, k * 0.414, 0.88, 1.443, 0.17, 0.16, 0.045);
    box(0xff9723, k * 0.59, 0.88, 1.41, 0.084, 0.16, 0.05, 0.022);
    rod(chrome, 0.024, [k * 0.11, 0.32, 1.35], [k * 0.11, 0.87, 1.19]);
    box(0xe13a21, k * 0.65, 0.8, -1.376, 0.16, 0.19, 0.045, 0.02);
  }
  // Rear registration plate, bumper, luggage rails and reflector strips.
  box(0xffba21, 0, 0.71, -1.386, 0.49, 0.18, 0.022);
  box(trim, 0, 0.36, -1.392, 1.56, 0.094, 0.082);
  for (const k of [-1, 1]) {
    box(chrome, k * 0.97, 1.64, 0.998, 0.135, 0.18, 0.015);
    box(0xffbc36, k * 0.65, 0.941, -1.38, 0.16, 0.064, 0.036);
    box(chrome, k * 0.78, 0.31, -0.13, 0.069, 0.052, 0.95);
    box(trim, k * 0.59, 2.151, -0.16, 0.045, 0.056, 2.12);
    box(chrome, 0, 2.191, k * 0.81 - 0.16, 1.31, 0.041, 0.053);
  }
  rod(rubber, 0.011, [-0.54, 1.31, 1.259], [0.12, 1.49, 1.296]);
  oval(trim, 0, 0.58, 1.39, 0.365, 0.27, 0.76);
  for (const [x, z] of [
    [0, 1.38],
    [-0.758, -0.937],
    [0.758, -0.937],
  ]) {
    axle = z;
    add(
      new TorusGeometry(0.235, 0.085, 7, 20).rotateY(Math.PI / 2),
      rubber,
      x,
      0.32,
      z,
    );
    add(
      new CylinderGeometry(0.175, 0.175, 0.13, 24).rotateZ(Math.PI / 2),
      chrome,
      x,
      0.32,
      z,
    );
    for (const k of [-1, 1]) {
      add(
        new TorusGeometry(0.137, 0.019, 4, 14).rotateY(Math.PI / 2),
        trim,
        x + k * 0.07,
        0.32,
        z,
      );
      oval(trim, x + k * 0.07, 0.32, z, 0.075, 0.15, 0.15);
      for (let i = 0; i < 6; i++)
        oval(
          rubber,
          x + k * 0.066,
          0.32 + 0.099 * Math.cos((i * Math.PI) / 3),
          z + 0.099 * Math.sin((i * Math.PI) / 3),
          0.018,
          0.034,
          0.034,
        );
    }
  }
  return [body, paint, glass].map((parts) => mergeGeometries(parts));
}
export const fleet = new Group();
let shapes: BufferGeometry[] | undefined;
let used = 0;
export function resetFleet() {
  used = 0;
  for (const v of fleet.children) v.visible = false;
}
export function tuk(
  x: number,
  s: number,
  yaw: number,
  color: number,
  travel: number,
) {
  if (s > 48 || s < -6) return;
  let vehicle = fleet.children[used++];
  if (!vehicle) {
    shapes ??= build();
    vehicle = new Group();
    shapes.forEach((shape, i) => {
      const mesh = new Mesh(
        shape,
        new MeshPhongMaterial({
          vertexColors: true,
          shininess: i === 0 ? 26 : 74,
          specular: i === 0 ? 0x36383d : 0xaaaaaa,
          transparent: i === 2,
          opacity: i === 2 ? 0.36 : 1,
          depthWrite: i !== 2,
        }),
      );
      if (i === 0) {
        // Rotate the baked wheels about their axles in the same body draw call.
        const spin = { value: 0 };
        mesh.userData.spin = spin;
        mesh.material.onBeforeCompile = (shader) => {
          shader.uniforms.spin = spin;
          shader.vertexShader =
            "attribute float axle; uniform float spin;\n" +
            shader.vertexShader
              .replace(
                "#include <beginnormal_vertex>",
                `#include <beginnormal_vertex>
              mat2 turn=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
              if(axle!=0.) objectNormal.yz=turn*objectNormal.yz;`,
              )
              .replace(
                "#include <begin_vertex>",
                `#include <begin_vertex>
              vec2 pivot=vec2(.32,axle);
              if(axle!=0.) transformed.yz=pivot+turn*(transformed.yz-pivot);`,
              );
        };
      }
      if (i === 2) {
        mesh.material.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
       vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float horizon=smoothstep(.12,.42,reflected.y);
       outgoingLight+=mix(vec3(.025,.055,.08),vec3(.5,.73,.96),horizon);
       #include <opaque_fragment>`,
          );
        };
      }
      mesh.castShadow = i !== 2;
      mesh.receiveShadow = true;
      vehicle.add(mesh);
    });
    const shade = new Mesh(
      new PlaneGeometry(2.55, 4.24),
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader:
          "varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `varying vec2 st;void main(){
    vec2 p=(st-.5)*vec2(2.55,-4.24);
    float wheel=min(length(p-vec2(0.,1.38)),length(vec2(abs(p.x)-.758,p.y+.937)));
    float occlusion=1.-smoothstep(.32,1.,length(p*vec2(.84,.52)));
    gl_FragColor=vec4(.01,.014,.027,max(.67*occlusion,.94*(1.-smoothstep(.05,.34,wheel))));
   }`,
      }),
    );
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.009;
    vehicle.add(shade);
    fleet.add(vehicle);
  }
  vehicle.children[0].userData.spin.value = travel / 0.32;
  vehicle.visible = true;
  vehicle.position.set(x, -0.02, -s);
  vehicle.rotation.y = yaw;
  (
    vehicle.children[1] as Mesh<BufferGeometry, MeshPhongMaterial>
  ).material.color.setHex(color);
  (
    vehicle.children[2] as Mesh<BufferGeometry, MeshPhongMaterial>
  ).material.color.setHex(0x7cb9d6);
}
export function disposeFleet() {
  shapes?.forEach((shape) => shape.dispose());
  fleet.traverse((o) => {
    if (o instanceof Mesh) {
      o.material.dispose();
      if (o.geometry.type === "PlaneGeometry") o.geometry.dispose();
    }
  });
}
