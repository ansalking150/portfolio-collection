"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

export const SKY = {
  top: "#3a71bd",
  mid: "#8bb5e6",
  horizon: "#eaeef0",
  ground: "#d9d0c3",
  sun: new THREE.Vector3(0.55, 0.42, -0.72).normalize(),
};

const skyVertex = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

const skyFragment = /* glsl */ `
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSun;
uniform float uSunStrength;
varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.28, h));
  col = mix(col, uTop, smoothstep(0.28, 0.9, h));
  col = mix(col, uGround, smoothstep(0.0, -0.25, h));
  float s = max(dot(d, uSun), 0.0);
  col += vec3(1.0, 0.96, 0.9) * (pow(s, 6.0) * 0.18 + pow(s, 64.0) * 0.35 + pow(s, 900.0) * 2.0) * uSunStrength;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

export function SkyDome({ radius = 300, sunStrength = 1 }: { radius?: number; sunStrength?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        uniforms: {
          uTop: { value: new THREE.Color(SKY.top) },
          uMid: { value: new THREE.Color(SKY.mid) },
          uHorizon: { value: new THREE.Color(SKY.horizon) },
          uGround: { value: new THREE.Color(SKY.ground) },
          uSun: { value: SKY.sun.clone() },
          uSunStrength: { value: sunStrength },
        },
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    [sunStrength],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[radius, 48, 24]} />
    </mesh>
  );
}

/** Sculpted plaster dunes. Height field is computed once on the CPU. */
export function Dunes({ segments }: { segments: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(150, 100, segments, Math.round(segments * 0.66));
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const peaks: [number, number, number, number][] = [
      // x, z, height, spread
      [-3.4, -4.6, 2.3, 2.4],
      [1.6, -6.4, 1.7, 2.0],
      [5.4, -3.2, 1.25, 1.7],
      [-8.5, -9.5, 2.6, 3.4],
      [9.5, -10.5, 2.2, 3.2],
      [0.5, -17, 3.4, 5.5],
      [-15, -6, 1.8, 4],
      [15, -5, 1.6, 3.5],
      [-1.2, -2.6, 0.9, 1.3],
    ];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      let h = 0;
      for (const [px, pz, ph, s] of peaks) {
        const dx = x - px;
        const dz = z - pz;
        h += ph * Math.exp(-(dx * dx + dz * dz) / (2 * s * s));
      }
      h += 0.35 * Math.sin(x * 0.33 + Math.sin(z * 0.27) * 1.8) * Math.cos(z * 0.21);
      h += 0.18 * Math.sin(x * 0.9 + z * 0.5);
      // keep the foreground low so the camera never clips
      const near = THREE.MathUtils.smoothstep(z, 1, 8);
      h *= 1 - near * 0.8;
      p.setY(i, h - 1.7);
    }
    g.computeVertexNormals();
    return g;
  }, [segments]);

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ece5d9",
        roughness: 0.94,
        metalness: 0,
        envMapIntensity: 0.55,
      }),
    [],
  );

  useEffect(() => () => {
    geo.dispose();
    mat.dispose();
  }, [geo, mat]);

  return <mesh geometry={geo} material={mat} position={[0, 0, -8]} />;
}
