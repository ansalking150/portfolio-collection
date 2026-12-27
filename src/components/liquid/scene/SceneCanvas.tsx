"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, AdaptiveEvents } from "@react-three/drei";
import * as THREE from "three";
import { QUALITY, type Tier } from "@/lib/quality";
import { projects } from "@/lib/projects";
import { Dunes, SkyDome, SKY } from "./Environment";
import { Cables, Ribbons } from "./Ribbons";
import { CameraRig, KeyLight, Lens } from "./Rig";

const TINTS = projects.map((p) => p.tint);

function ReadySignal({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current >= (reduced ? 1 : 3)) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

/** Reflection world: the sky, a warm ground bounce, a dark horizon band for chrome contrast. */
function ReflectionWorld({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <SkyDome radius={60} sunStrength={1.6} />
      <mesh position={[0, -3, 0]}>
        <cylinderGeometry args={[45, 45, 7, 48, 1, true]} />
        <meshBasicMaterial color="#7c7268" side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, -8, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[46, 48]} />
        <meshBasicMaterial color="#d8cebf" toneMapped={false} />
      </mesh>
      <Lightformer form="rect" intensity={5} color="#fff6ea" position={[18, 14, -22]} scale={[22, 7, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.8} color="#ffffff" position={[-20, 8, 12]} scale={[14, 4, 1]} target={[0, 0, 0]} />
      <Lightformer form="ring" intensity={1.2} color="#cfe1ff" position={[0, 22, 0]} scale={10} target={[0, 0, 0]} />
    </Environment>
  );
}

export default function SceneCanvas({
  tier,
  reduced,
  onReady,
  onContextLost,
}: {
  tier: Exclude<Tier, "none">;
  reduced: boolean;
  onReady: () => void;
  onContextLost?: () => void;
}) {
  const q = QUALITY[tier];
  const [dpr, setDpr] = useState<number>(Math.min(q.dpr[1], typeof window !== "undefined" ? window.devicePixelRatio : 1));

  return (
    <Canvas
      dpr={dpr}
      frameloop={reduced ? "demand" : "always"}
      camera={{ fov: 38, near: 0.1, far: 400, position: [0, 1.35, 10.5] }}
      gl={{
        antialias: q.antialias,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.02;
        gl.transmissionResolutionScale = q.transmissionScale;
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          false,
        );
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <color attach="background" args={[SKY.horizon]} />
      <fog attach="fog" args={["#e4eaee", 16, 78]} />
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(q.dpr[1], d + 0.15))}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <AdaptiveEvents />
      <Suspense fallback={null}>
        <ReflectionWorld resolution={q.envResolution} />
        <SkyDome />
        <hemisphereLight args={["#d4e6ff", "#e7dccb", 0.55]} />
        <KeyLight tints={TINTS} />
        <Dunes segments={q.duneSegments} />
        <Ribbons segments={q.ribbonSegments} count={q.ribbonCount} transmission={q.transmission} />
        <Cables />
        {q.lens && !reduced && <Lens />}
        <CameraRig reduced={reduced} />
        <ReadySignal reduced={reduced} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
