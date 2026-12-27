"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { detectTier, type Tier } from "@/lib/quality";
import { sceneState } from "@/lib/sceneState";
import { asset } from "@/lib/site";

const SceneCanvas = dynamic(() => import("./scene/SceneCanvas"), {
  ssr: false,
  loading: () => null,
});

/**
 * Isolated 3D backdrop layer.
 * - Renders the high-res Liquid Glass poster immediately for zero-delay FCP.
 * - Lazily boots Three.js / R3F only on capable GPUs.
 * - Falls back cleanly on software WebGL, Save-Data, low-end mobile, or context loss.
 * - Respects prefers-reduced-motion.
 */
export function LiquidStage({ inspectMode = false }: { inspectMode?: boolean }) {
  const [tier, setTier] = useState<Tier>("none");
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateReduced = () => {
      setReduced(mq.matches);
      sceneState.reducedMotion = mq.matches;
    };
    updateReduced();
    mq.addEventListener("change", updateReduced);

    setTier(detectTier());

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    window.addEventListener("webglcontextlost", onContextLost, false);

    return () => {
      mq.removeEventListener("change", updateReduced);
      window.removeEventListener("webglcontextlost", onContextLost);
    };
  }, []);

  const showWebGL = tier !== "none" && !contextLost;

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-[#dce6f2]"
      style={{ pointerEvents: inspectMode ? "auto" : "none" }}
      aria-hidden
    >
      {/* Static poster: instant paint + seamless fallback for non-WebGL / reduced devices */}
      <div
        className="absolute inset-0 transition-opacity duration-1000 ease-out"
        style={{ opacity: showWebGL && ready ? 0 : 1 }}
      >
        <Image
          src={asset("/poster.jpg")}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-[1.03]"
        />
        {/* subtle daylight gradient veil for left-side text legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(65% 80% at 18% 45%, rgba(235, 243, 252, 0.56), transparent 68%), linear-gradient(180deg, rgba(160, 194, 232, 0.14) 0%, transparent 38%, rgba(226, 220, 210, 0.28) 100%)",
          }}
        />
      </div>

      {/* Real-time 3D scene */}
      {showWebGL && (
        <div
          className="absolute inset-0 transition-opacity duration-1000 ease-out"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <SceneCanvas
            tier={tier}
            reduced={reduced}
            onReady={() => setReady(true)}
            onContextLost={() => setContextLost(true)}
          />
        </div>
      )}

      {/* Subtle architectural readability veil — softens when inspectMode is active */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: inspectMode ? 0 : 1,
          background:
            "radial-gradient(58% 78% at 16% 42%, rgba(240, 246, 252, 0.42), transparent 70%), linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 18%, transparent 78%, rgba(18, 28, 44, 0.22) 100%)",
        }}
      />
    </div>
  );
}
