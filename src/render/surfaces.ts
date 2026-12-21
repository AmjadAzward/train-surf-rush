import {
  DataTexture,
  RedFormat,
  RepeatWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
} from "three";
import { random } from "../game/track";

// Periodic, seeded octaves shared by the sky, vegetation and painted metal.
function noiseMap() {
  const size = 256,
    pixels = new Uint8Array(size * size),
    rng = random(732);
  const lattice = Float32Array.from(pixels, () => rng());
  function sample(x: number, y: number, n: number) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const at = (a: number, b: number) => lattice[(a % n) + (b % n) * size];
    const u = x - i,
      v = y - j;
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
      (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    );
  }
  for (let i = 0; i < pixels.length; i++) {
    const x = (i % size) / size,
      y = Math.floor(i / size) / size;
    let value = 0,
      weight = 0.42;
    for (let n = 8; n <= size; n *= 2) {
      value += weight * sample(x * n, y * n, n);
      weight *= 0.61;
    }
    pixels[i] = Math.min(255, value * 255);
  }
  const tex = new DataTexture(pixels, size, size, RedFormat);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
export const grain = noiseMap();

// Local dimensions keep the weathering locked to the moving parts.
export const surfaceLighting = `
vec2 plane = localPoint.xy + localPoint.z*vec2(.41,1.);
float wear=texture(grain,plane*.37).r;
float fleck=texture(grain,plane*2.35).r;
outgoingLight*=.84+.21*wear+.11*fleck;
if(panel.x>0.){
 float edge=min(panel.x,panel.y);
 float dirt=(1.-smoothstep(.0,.15,edge))*(1.1-wear);
 float scratch=texture(grain,plane*vec2(3.,.14)).r;
 outgoingLight*=.72+.26*scratch+.26*wear-.67*dirt;
 outgoingLight+=vec3(.12,.16,.2)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*(.3+wear);
 outgoingLight=mix(outgoingLight,vec3(.19,.079,.029),smoothstep(.54,.85,dirt)*.75);
}
if(leaf>0.){
 float patches=texture(grain,plane*.12).r;
 outgoingLight*=vec3(.37,.46,.37)+vec3(.95,.77,.62)*smoothstep(.15,.82,patches*.55+fleck*.45);
}
`;
