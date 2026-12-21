import { maps } from "./maps";
import { grain } from "./surfaces";
import {
  AdditiveBlending,
  BackSide,
  Color,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  ShaderMaterial,
  Mesh,
  SphereGeometry,
} from "three";
const tint = new Color();
const matrix = new Matrix4();
export function dome(sky: Color, haze: Color) {
  const surface = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: {
      skyPhoto: maps.skyPhoto,
      grain: { value: grain },
      sky: { value: sky },
      haze: { value: haze },
    },
    vertexShader:
      "varying vec3 ray; varying float elevation;void main(){ray=position; elevation=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform sampler2D grain,skyPhoto; varying vec3 ray; varying float elevation;uniform vec3 sky;uniform vec3 haze;
void main(){
gl_FragColor=vec4(mix(haze,sky,smoothstep(-.05,.32,elevation)),1.);
float sun=distance(normalize(ray),normalize(vec3(-.152,.19,-1.)));
float day=smoothstep(.38,.72,sky.b);
vec3 halo=vec3(1.,.55,.16)*exp(-sun*6.)*day;
vec3 dir=normalize(ray);
vec2 uvSky=dir.xz/(max(.02,dir.y)+.12);
float clouds=texture(grain,uvSky*.13).r*.72+texture(grain,uvSky*.46).r*.28;
float density=smoothstep(.45,.68,clouds)*smoothstep(.01,.17,dir.y);
vec3 cloud=mix(haze*.72,vec3(1.,.97,.9),day*.87);
gl_FragColor.rgb=mix(gl_FragColor.rgb,cloud,density*.86)+halo;
vec2 photoUV=vec2(.61+atan(dir.x,-dir.z)/6.283185,.5-asin(dir.y)/3.141593);
vec3 photo=texture(skyPhoto,photoUV).rgb;
if(photo.b>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,photo*photo*vec3(1.12,1.1,1.04)+halo,day*.84*smoothstep(.0,.12,dir.y));
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.89,.97,1.),vec3(1.,.94,.61),day),1.-smoothstep(.032,.035,sun));
// Staggered ridgelines sit behind the railway at every bend.
for(int i=0;i<3;i++){
 float layer=float(i);
 vec2 u=dir.xz*(.31+.12*layer)+layer*.38;
 float ridge=texture(grain,u).r*.22+texture(grain,u*3.8).r*.036-.039*layer;
 vec3 forest=mix(vec3(.016,.026,.068),vec3(.044,.19,.18),day);
 vec3 hills=mix(forest,haze,.65-.22*layer);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,hills,1.-smoothstep(ridge-.003,ridge+.003,dir.y));
}
#include <colorspace_fragment>
}`,
  });
  return new Mesh(new SphereGeometry(140, 24, 14), surface);
}
export const lights = new InstancedMesh(
  new PlaneGeometry(),
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `varying vec2 coord;varying vec3 tint;void main(){coord=uv-.5;tint=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 coord;varying vec3 tint;void main(){gl_FragColor=vec4(tint,pow(max(0.,1.-length(coord)*2.),2.)*.64);}`,
  }),
  180,
);
lights.frustumCulled = false;
lights.setColorAt(0, tint);
export function glow(x: number, y: number, s: number, size: number, c: number) {
  const i = lights.count;
  if (i >= 180) return;
  lights.count++;
  matrix.makeScale(size, size, 1);
  matrix.setPosition(x, y, -s);
  lights.setMatrixAt(i, matrix);
  lights.setColorAt(i, tint.setHex(c));
}
