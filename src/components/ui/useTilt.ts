"use client";

import { useCallback, useRef } from "react";
import { useMotionValue, useSpring, useReducedMotion, type MotionValue } from "motion/react";

/**
 * Pointer-driven perspective tilt + specular hotspot (writes --mx/--my on the
 * element so `.glass` and custom glare layers can follow the light).
 */
export function useTilt<T extends HTMLElement>(max = 6) {
  const ref = useRef<T>(null);
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const springRX: MotionValue<number> = useSpring(rx, { stiffness: 150, damping: 18, mass: 0.5 });
  const springRY: MotionValue<number> = useSpring(ry, { stiffness: 150, damping: 18, mass: 0.5 });

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const el = ref.current;
      if (!el || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      if (reduce) return;
      ry.set((px - 0.5) * max * 2);
      rx.set(-(py - 0.5) * max * 2);
    },
    [max, reduce, rx, ry],
  );

  const onPointerLeave = useCallback(() => {
    rx.set(0);
    ry.set(0);
    const el = ref.current;
    if (el) {
      el.style.setProperty("--mx", "30%");
      el.style.setProperty("--my", "0%");
    }
  }, [rx, ry]);

  return { ref, rotateX: springRX, rotateY: springRY, onPointerMove, onPointerLeave };
}
