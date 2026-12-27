"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";

/**
 * Subtle translucent refraction ring for desktop mouse users.
 * Complements the native cursor rather than replacing it.
 */
export function LiquidCursor() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 260, damping: 26, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 260, damping: 26, mass: 0.45 });

  useEffect(() => {
    if (reduce) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      setLabel(target?.dataset.cursor || null);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reduce, rawX, rawY]);

  if (!enabled || reduce) return null;

  const expanded = Boolean(label);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[70] -translate-x-1/2 -translate-y-1/2"
      style={{ x, y }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.25 }}
    >
      <motion.div
        animate={{
          width: expanded ? 78 : 28,
          height: expanded ? 32 : 28,
          borderRadius: 999,
        }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="flex items-center justify-center border border-white/75 bg-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_20px_-6px_rgba(14,17,22,0.22)] backdrop-blur-md"
      >
        {expanded && (
          <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-ink uppercase">
            {label}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}
