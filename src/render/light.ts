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
    uniforms: { sky: { value: sky }, haze: { value: haze } },
    vertexShader:
      "varying vec3 ray; varying float elevation;void main(){ray=position; elevation=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 ray; varying float elevation;uniform vec3 sky;uniform vec3 haze;
void main(){
gl_FragColor=vec4(mix(haze,sky,smoothstep(-.05,.32,elevation)),1.);
float sun=distance(normalize(ray),normalize(vec3(-.152,.19,-1.)));
float day=smoothstep(.38,.72,sky.b);
vec3 halo=vec3(1.,.55,.16)*exp(-sun*6.)*day;
gl_FragColor.rgb+=halo;
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.89,.97,1.),vec3(1.,.94,.61),day),1.-smoothstep(.067,.071,sun));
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
