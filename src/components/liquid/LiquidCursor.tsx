"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";

/**
 * Translucent liquid-glass refraction halo.
 * - Desktop mouse: softly follows the pointer and expands into contextual pills (`Open`, `Inspect`, etc.).
 * - Mobile touch: wakes up as a tactile glass refraction lens gliding right around your finger
 *   as you touch and scroll across the screen, then smoothly dissolves after lifting.
 */
export function LiquidCursor() {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [suppressed, setSuppressed] = useState(false);
  const [touchMode, setTouchMode] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.42 });
  const y = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.42 });

  useEffect(() => {
    if (reduce) return;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setTouchMode(false);
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
      const el = e.target as HTMLElement | null;
      const onLiquidNav = Boolean(el?.closest(".liquid-nav, .liquid-pill"));
      setSuppressed(onLiquidNav);
      const target = el?.closest<HTMLElement>("[data-cursor]");
      setLabel(onLiquidNav ? null : target?.dataset.cursor || null);
    };

    const onLeave = () => setVisible(false);

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (hideTimer) clearTimeout(hideTimer);
      setTouchMode(true);
      setLabel(null);
      rawX.jump(t.clientX);
      rawY.jump(t.clientY - 26);
      setVisible(true);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (hideTimer) clearTimeout(hideTimer);
      setTouchMode(true);
      rawX.set(t.clientX);
      rawY.set(t.clientY - 26);
      setVisible(true);
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length > 0) return;
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setVisible(false), 450);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [reduce, rawX, rawY]);

  if (reduce) return null;

  const expanded = !touchMode && Boolean(label);
  const size = touchMode ? 64 : 28;

  const shown = visible && (!suppressed || touchMode);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[70] -translate-x-1/2 -translate-y-1/2"
      style={{ x, y }}
      animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : 0.65 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        animate={{
          width: expanded ? 78 : size,
          height: expanded ? 32 : size,
          borderRadius: 999,
        }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className={
          touchMode
            ? "flex items-center justify-center border border-white/80 bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.65),rgba(200,224,255,0.18)_55%,rgba(255,255,255,0.06))] shadow-[inset_0_2px_4px_rgba(255,255,255,0.95),inset_0_-2px_6px_rgba(63,120,196,0.22),0_12px_28px_-8px_rgba(14,17,22,0.28)] backdrop-blur-[3px] backdrop-saturate-150 backdrop-brightness-105"
            : expanded
              ? "flex items-center justify-center border border-white/85 bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_-6px_rgba(14,17,22,0.22)] backdrop-blur-md"
              : "flex items-center justify-center border border-white/80 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_16px_-6px_rgba(14,17,22,0.2)]"
        }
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
