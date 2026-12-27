import * as THREE from "three";

/** Shared uniforms: one object, referenced by every ribbon program. */
export const ribbonUniforms = {
  uTime: { value: 0 },
  uMouse: { value: new THREE.Vector2(0, 0) },
  uMouseStr: { value: 0 },
  uAspect: { value: 1 },
  uSurge: { value: 0 },
};

const NOISE = /* glsl */ `
vec3 lg_mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 lg_mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 lg_perm(vec4 x){return lg_mod289(((x*34.0)+1.0)*x);}
vec4 lg_taylor(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float lg_snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=lg_mod289(i);
  vec4 p=lg_perm(lg_perm(lg_perm(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=lg_taylor(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const HEADER = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseStr;
uniform float uAspect;
uniform float uSurge;
uniform float uAmp;
uniform float uFreq;
uniform float uPhase;
attribute vec3 aTanU;
attribute vec3 aTanV;
attribute vec2 aRib;
${NOISE}
float lgEdge;
vec3 lgDisplace(vec3 p, vec3 n){
  float t = uTime + uPhase;
  float d = lg_snoise(p * uFreq + vec3(t * 0.11, t * 0.07, -t * 0.09)) * uAmp;
  d += sin(dot(p, vec3(0.9, 0.5, 0.3)) * 1.3 - t * 0.55) * uAmp * 0.45;
  d *= lgEdge;
  // travelling surge wave (section changes / scroll velocity)
  d += sin(dot(p, vec3(0.7, 0.45, 0.2)) * 2.6 - t * 2.4) * uSurge * 0.16 * lgEdge;
  // localized cursor distortion, measured in screen space
  vec4 c = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
  vec2 ndc = c.xy / max(c.w, 0.0001);
  vec2 dm = (ndc - uMouse) * vec2(uAspect, 1.0);
  float r2 = dot(dm, dm);
  d += uMouseStr * exp(-r2 * 9.0) * (0.6 + 0.4 * cos(sqrt(r2) * 15.0 - t * 2.2));
  return p + n * d;
}
`;

const NORMAL_CHUNK = /* glsl */ `
#include <beginnormal_vertex>
lgEdge = (0.35 + 0.65 * abs(aRib.y * 2.0 - 1.0)) * smoothstep(0.0, 0.06, aRib.x) * smoothstep(1.0, 0.94, aRib.x) + 0.08;
vec3 lgP0 = lgDisplace(position, normal);
vec3 lgP1 = lgDisplace(position + aTanU * 0.05, normal);
vec3 lgP2 = lgDisplace(position + aTanV * 0.05, normal);
vec3 lgN = normalize(cross(lgP1 - lgP0, lgP2 - lgP0));
if (dot(lgN, objectNormal) < 0.0) lgN = -lgN;
objectNormal = lgN;
`;

export type RibbonMotion = { amp: number; freq: number; phase: number };

export function patchRibbonMaterial<T extends THREE.Material>(mat: T, m: RibbonMotion): T {
  const local = {
    uAmp: { value: m.amp },
    uFreq: { value: m.freq },
    uPhase: { value: m.phase },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, ribbonUniforms, local);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${HEADER}`)
      .replace("#include <beginnormal_vertex>", NORMAL_CHUNK)
      .replace("#include <begin_vertex>", "vec3 transformed = lgP0;");
  };
  mat.customProgramCacheKey = () => "lg-ribbon-v1";
  return mat;
}

export type RibbonShape = {
  points: [number, number, number][];
  width: number;
  twist: number;
  twistOffset?: number;
  curl?: number;
  taper?: number;
};

/** Sheet swept along a Catmull-Rom spine, with twist, curl and tapered ends. */
export function buildRibbonGeometry(shape: RibbonShape, segs: number, wsegs: number) {
  const curve = new THREE.CatmullRomCurve3(
    shape.points.map((p) => new THREE.Vector3(...p)),
    false,
    "centripetal",
  );
  const frames = curve.computeFrenetFrames(segs, false);
  const cols = wsegs + 1;
  const rows = segs + 1;
  const pos = new Float32Array(rows * cols * 3);
  const rib = new Float32Array(rows * cols * 2);
  const P = new THREE.Vector3();
  const A = new THREE.Vector3();
  const C = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const curl = shape.curl ?? 0.25;
  const taperMin = shape.taper ?? 0.15;

  for (let i = 0; i < rows; i++) {
    const u = i / segs;
    curve.getPointAt(u, P);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const T = frames.tangents[i];
    const theta = (shape.twistOffset ?? 0) + shape.twist * u + Math.sin(u * Math.PI * 2) * 0.35;
    A.copy(N).multiplyScalar(Math.cos(theta)).add(tmpB.copy(B).multiplyScalar(Math.sin(theta)));
    C.crossVectors(T, A).normalize();
    const w = shape.width * (taperMin + (1 - taperMin) * Math.pow(Math.sin(Math.PI * u), 0.55));
    for (let j = 0; j < cols; j++) {
      const v = j / wsegs - 0.5;
      const k = (i * cols + j) * 3;
      const bend = curl * (v * v * 4 - 1) * w * 0.25;
      pos[k] = P.x + A.x * v * w + C.x * bend;
      pos[k + 1] = P.y + A.y * v * w + C.y * bend;
      pos[k + 2] = P.z + A.z * v * w + C.z * bend;
      const r = (i * cols + j) * 2;
      rib[r] = u;
      rib[r + 1] = j / wsegs;
    }
  }

  const tanU = new Float32Array(rows * cols * 3);
  const tanV = new Float32Array(rows * cols * 3);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const at = (i: number, j: number, out: THREE.Vector3) => {
    const k = (i * cols + j) * 3;
    return out.set(pos[k], pos[k + 1], pos[k + 2]);
  };
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const k = (i * cols + j) * 3;
      at(Math.min(i + 1, rows - 1), j, a).sub(at(Math.max(i - 1, 0), j, b)).normalize();
      tanU[k] = a.x;
      tanU[k + 1] = a.y;
      tanU[k + 2] = a.z;
      at(i, Math.min(j + 1, cols - 1), a).sub(at(i, Math.max(j - 1, 0), b)).normalize();
      tanV[k] = a.x;
      tanV[k + 1] = a.y;
      tanV[k + 2] = a.z;
    }
  }

  const index: number[] = [];
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < wsegs; j++) {
      const a0 = i * cols + j;
      const b0 = a0 + cols;
      index.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aRib", new THREE.BufferAttribute(rib, 2));
  geo.setAttribute("aTanU", new THREE.BufferAttribute(tanU, 3));
  geo.setAttribute("aTanV", new THREE.BufferAttribute(tanV, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  if (geo.boundingSphere) geo.boundingSphere.radius += 0.6; // room for displacement
  return geo;
}
