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
 vec3 plate=texture(metalPhoto,localPoint.xz/3.45).rgb;
 if(plate.g>0.){
  float scuff=clamp((plate.g-.29)*2.8,-.45,.38);
  outgoingLight*=.86+scuff;
  outgoingLight+=max(0.,plate.r-plate.b-.04)*vec3(.42,.13,.025);
 }
 float edge=min(panel.x,panel.y);
 float dirt=(1.-smoothstep(.0,.15,edge))*(1.1-wear);
 float scratch=texture(grain,plane*vec2(3.,.14)).r;
 outgoingLight*=.72+.26*scratch+.26*wear-.67*dirt;
 // Occlusion beside the raised ribs and cross seams, in carriage metres.
 float across=abs(localPoint.x);
 float rib=abs(across-.58);
 float seam=abs(mod(localPoint.z+1.5,3.)-1.5);
 float detail=1.-smoothstep(8.,25.,length(vViewPosition));
 float shade=.32*(1.-smoothstep(.02,.115,rib))+.36*(1.-smoothstep(.02,.14,seam));
 outgoingLight*=1.-detail*shade;
 // Recessed fasteners with a dark washer and sunlit bevel.
 vec2 bolt=vec2(across-.747,mod(localPoint.z+.375,.75)-.375);
 float radius=length(bolt);
 float aa=max(.002,fwidth(radius));
 float washer=1.-smoothstep(.032-aa,.032+aa,radius);
 float cap=1.-smoothstep(.022-aa,.022+aa,radius);
 outgoingLight*=1.+detail*(-.78*washer+cap*(.66-18.*(bolt.x+bolt.y)));
 // Rough metal reflects the sky at grazing angles. Break up the highlight
 // along the brushed grain and leave the recessed edges matte.
 float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
 float gloss=grazing*grazing*(.15+.38*scratch)*(1.-.7*dirt);
 outgoingLight=mix(outgoingLight,reflectedSky,gloss*lamps.z);
 outgoingLight=mix(outgoingLight,vec3(.19,.079,.029),smoothstep(.54,.85,dirt)*.75);
}
if(surfaceId==2.){
 float stone=texture(gravelPhoto,localPoint.xz/2.).g;
 if(stone>0.)outgoingLight*=clamp(stone*4.,.24,2.);
}
if(surfaceId==3.){
 vec3 wall=texture(brickPhoto,vec2(localPoint.z,-localPoint.y)*.25).rgb;
 if(wall.r>0.)outgoingLight*=wall*3.5;
 float lamp=exp(-length(vec2(localPoint.z,localPoint.y-2.)*vec2(1.4,.72)));
 outgoingLight+=vec3(.66,.24,.04)*lamp;
}
if(surfaceId==4.){
 // Salt-stained limewash with patches of exposed brick toward street level.
 vec2 wallUV=vec2(localPoint.x+localPoint.z,pos.y);
 vec3 brick=texture(brickPhoto,wallUV*.31).rgb;
 float runoff=texture(grain,wallUV*vec2(.55,.07)).r;
 float erosion=(1.-smoothstep(.05,1.45,pos.y))*smoothstep(.32,.69,runoff);
 outgoingLight*=.64+.36*runoff+.34*fleck;
 if(brick.r>0.) outgoingLight=mix(outgoingLight,brick*.94,erosion*.74);
 outgoingLight*=1.-.33*smoothstep(2.85,3.45,pos.y);
}
if(surfaceId==5.){
 vec2 tile=localPoint.xz*vec2(2.8,5.);
 float fade=1.-smoothstep(.2,.6,length(fwidth(tile)));
 float ridge=cos(6.28318*tile.y);
 float lip=smoothstep(.72,1.,fract(abs(tile.x)));
 outgoingLight*=.78+.4*wear+fade*(.18*ridge-.36*lip);
}
if(leaf>0.){
 vec3 grass=texture(grassPhoto,plane*.29).rgb;
 if(grass.g>0.)outgoingLight*=clamp(grass.g*2.3,.27,1.75);
 float patches=texture(grain,plane*.12).r;
 outgoingLight*=vec3(.37,.46,.37)+vec3(.95,.77,.62)*smoothstep(.15,.82,patches*.55+fleck*.45);
}
`;
