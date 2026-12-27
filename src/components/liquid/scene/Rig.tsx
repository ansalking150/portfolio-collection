"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sceneState } from "@/lib/sceneState";
import { ribbonUniforms } from "./ribbon";

/** Camera keyframes, one per page section (hero, work, about, stack, contact). */
const KEYS = {
  pos: [
    [0, 1.35, 10.5],
    [-3.0, 2.3, 7.2],
    [2.6, 4.6, 6.0],
    [0.6, 0.35, 5.2],
    [0, 2.1, 13.5],
  ],
  target: [
    [0.6, 2.7, 0],
    [1.6, 3.4, -2],
    [-0.6, 6.0, -3],
    [2.4, 0.4, -8],
    [0, 2.9, 0],
  ],
};

const damp = THREE.MathUtils.damp;

export function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, size, invalidate } = useThree();
  const posCurve = useMemo(
    () => new THREE.CatmullRomCurve3(KEYS.pos.map((p) => new THREE.Vector3(...(p as [number, number, number])))),
    [],
  );
  const tgtCurve = useMemo(
    () => new THREE.CatmullRomCurve3(KEYS.target.map((p) => new THREE.Vector3(...(p as [number, number, number])))),
    [],
  );
  const s = useRef({ t: 0, px: 0, py: 0, focus: 0, mouseStr: 0, surge: 0 });
  const basePos = useMemo(() => new THREE.Vector3(), []);
  const baseTgt = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const forward = useMemo(() => new THREE.Vector3(), []);
  const n = KEYS.pos.length - 1;
  const portrait = size.width < size.height;

  useEffect(() => {
    if (!reduced) return;
    const onScroll = () => invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduced, invalidate]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 20);
    const st = s.current;
    const target = THREE.MathUtils.clamp(sceneState.camT, 0, n);

    if (reduced) {
      st.t = target;
    } else {
      st.t = damp(st.t, target, 2.6, dt);
      const pActive = sceneState.pointerActive ? 1 : 0;
      st.px = damp(st.px, sceneState.pointer.x * pActive, 2.2, dt);
      st.py = damp(st.py, sceneState.pointer.y * pActive, 2.2, dt);
    }
    st.focus = damp(st.focus, sceneState.focus, 3, dt);

    posCurve.getPoint(st.t / n, basePos);
    tgtCurve.getPoint(st.t / n, baseTgt);

    // portrait screens: pull back and centre so the sculpture stays in frame
    if (portrait) {
      basePos.z += 4.5;
      basePos.x *= 0.4;
      baseTgt.x *= 0.3;
    }

    camera.position.set(
      basePos.x + st.px * 0.6,
      basePos.y + st.py * 0.32,
      basePos.z,
    );
    look.set(baseTgt.x + st.px * 0.18, baseTgt.y + st.py * 0.1, baseTgt.z);
    // focus: gentle dolly when a case study is open
    if (st.focus > 0.001) {
      forward.subVectors(look, camera.position).normalize().multiplyScalar(st.focus * 1.6);
      camera.position.add(forward);
    }
    camera.lookAt(look);

    // ribbon uniforms
    if (!reduced) ribbonUniforms.uTime.value = state.clock.elapsedTime;
    // decay native scroll velocity smoothly between scroll events
    sceneState.velocity = damp(sceneState.velocity, 0, 5, dt);
    const vel = Math.min(Math.abs(sceneState.velocity) / 34, 1.1);
    sceneState.surge = damp(sceneState.surge, 0, 1.4, dt);
    st.surge = damp(st.surge, reduced ? 0 : sceneState.surge + vel * 0.72, 4.5, dt);
    ribbonUniforms.uSurge.value = st.surge;
    const pointerGoal = sceneState.pointerActive && !reduced ? (sceneState.isTouch ? 0.36 : 0.24) : 0;
    st.mouseStr = damp(st.mouseStr, pointerGoal, sceneState.isTouch ? 5.5 : 3, dt);
    ribbonUniforms.uMouseStr.value = st.mouseStr;
    const mu = ribbonUniforms.uMouse.value;
    const muSpeed = sceneState.isTouch ? 9.5 : 6;
    mu.x = damp(mu.x, sceneState.pointer.x, muSpeed, dt);
    mu.y = damp(mu.y, sceneState.pointer.y, muSpeed, dt);
    ribbonUniforms.uAspect.value = size.width / size.height;
  });

  return null;
}

/**
 * Glass droplet. Rests near the headline like the orb in the reference;
 * in the hero it trails the cursor with a soft spring and stretches with speed.
 */
export function Lens() {
  const ref = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const goal = useMemo(() => new THREE.Vector3(), []);
  const vel = useMemo(() => new THREE.Vector3(), []);
  const prev = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const up = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const st = useRef({ ndx: -0.08, ndy: 0.22, scale: 0, init: false });

  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 0,
        roughness: 0,
        transmission: 1,
        thickness: 1.4,
        ior: 1.52,
        iridescence: 0.5,
        iridescenceIOR: 1.3,
        attenuationColor: new THREE.Color("#e2eeff"),
        attenuationDistance: 4,
        envMapIntensity: 1.6,
        specularIntensity: 1,
      }),
    [],
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((_, rawDelta) => {
    const m = ref.current;
    if (!m) return;
    const dt = Math.min(rawDelta, 1 / 20);
    const s = st.current;
    const inHero = sceneState.camT < 0.55;
    const touchActive = sceneState.touching;
    const follow = (inHero || touchActive) && sceneState.pointerActive;
    const tx = follow ? sceneState.pointer.x : -0.08;
    // Offset slightly above the thumb on touch so the finger doesn't cover the refracting droplet
    const ty = follow ? Math.min(0.88, sceneState.pointer.y + (sceneState.isTouch ? 0.14 : 0)) : 0.22;
    const followSpeed = follow ? (sceneState.isTouch ? 7.5 : 3.2) : 1.6;
    s.ndx = damp(s.ndx, tx, followSpeed, dt);
    s.ndy = damp(s.ndy, ty, followSpeed, dt);

    tmp.set(s.ndx, s.ndy, 0.5).unproject(camera).sub(camera.position).normalize();
    goal.copy(camera.position).addScaledVector(tmp, 5.2);
    if (!s.init) {
      m.position.copy(goal);
      prev.copy(goal);
      s.init = true;
    }
    m.position.copy(goal);
    vel.subVectors(m.position, prev).divideScalar(Math.max(dt, 1e-3));
    prev.copy(m.position);

    const heroVis = 1 - THREE.MathUtils.smoothstep(sceneState.camT, 0.25, 0.7);
    const visible = touchActive ? 1 : heroVis;
    s.scale = damp(s.scale, visible, touchActive ? 7 : 4, dt);
    const speed = Math.min(vel.length() * 0.06, 0.5);
    if (speed > 0.002) {
      q.setFromUnitVectors(up, tmp.copy(vel).normalize());
      m.quaternion.slerp(q, 0.25);
    }
    const baseRadius = sceneState.isTouch ? 0.26 : 0.2;
    const r = baseRadius * s.scale;
    m.scale.set(r * (1 + speed), r * (1 - speed * 0.35), r * (1 - speed * 0.35));
    m.visible = s.scale > 0.01;
  });

  return (
    <mesh ref={ref} material={mat}>
      <sphereGeometry args={[1, 64, 32]} />
    </mesh>
  );
}

/** Key light that shifts toward the hovered project's tint. */
export function KeyLight({ tints }: { tints: string[] }) {
  const ref = useRef<THREE.DirectionalLight>(null);
  const base = useMemo(() => new THREE.Color("#fff1dc"), []);
  const colors = useMemo(() => tints.map((t) => new THREE.Color(t)), [tints]);
  const target = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    const l = ref.current;
    if (!l) return;
    const h = sceneState.hover;
    target.copy(base);
    if (h >= 0 && colors[h]) target.lerp(colors[h], 0.55);
    l.color.lerp(target, 1 - Math.exp(-4 * dt));
    l.intensity = damp(l.intensity, h >= 0 ? 3.0 : 2.4, 4, dt);
  });
  return <directionalLight ref={ref} position={[9, 7, -5]} intensity={2.4} color="#fff1dc" />;
}
