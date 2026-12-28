"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { pulse } from "@/lib/sceneState";

export type LiquidNavItem<T extends string = string> = {
  id: T;
  label: string;
};

/**
 * Interactive Liquid Glass navigation bar.
 * Features:
 * - Cursor/touch-tracked optical specular glow & prismatic chromatic glass rim on the bar.
 * - A glossy liquid-glass hover droplet that glides smoothly like water from item to item.
 * - A convex refractive active glass capsule that morphs with spring physics on selection.
 */
export function LiquidGlassBar<T extends string>({
  items,
  activeId,
  onSelect,
  layoutPrefix,
  ariaLabel,
  role = "navigation",
  itemRole,
  className = "",
  itemClassName = "",
}: {
  items: readonly LiquidNavItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  layoutPrefix: string;
  ariaLabel: string;
  role?: "navigation" | "tablist";
  itemRole?: "tab";
  className?: string;
  itemClassName?: string;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<T | null>(null);
  const [barHovered, setBarHovered] = useState(false);
  const reduce = useReducedMotion();

  const updatePointer = useCallback((clientX: number, clientY: number) => {
    const el = barRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    const py = Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100));
    el.style.setProperty("--mx", `${px.toFixed(1)}%`);
    el.style.setProperty("--my", `${py.toFixed(1)}%`);
  }, []);

  return (
    <div
      ref={barRef}
      role={role}
      aria-label={ariaLabel}
      onPointerEnter={(e) => {
        setBarHovered(true);
        updatePointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        setBarHovered(false);
        setHoveredId(null);
        if (barRef.current) {
          barRef.current.style.setProperty("--mx", "30%");
          barRef.current.style.setProperty("--my", "0%");
        }
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) {
          setBarHovered(true);
          updatePointer(t.clientX, t.clientY);
        }
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) updatePointer(t.clientX, t.clientY);
      }}
      onTouchEnd={() => {
        setBarHovered(false);
        setHoveredId(null);
      }}
      data-hovered={barHovered ? "true" : "false"}
      className={`liquid-nav inline-flex flex-wrap items-center gap-1 rounded-full p-1.5 ${className}`}
    >
      {items.map((item) => {
        const isActive = activeId === item.id;
        const isHovered = hoveredId === item.id;

        return (
          <button
            key={item.id}
            type="button"
            role={itemRole}
            aria-selected={itemRole === "tab" ? isActive : undefined}
            aria-current={itemRole !== "tab" && isActive ? "true" : undefined}
            onPointerEnter={() => {
              setHoveredId(item.id);
              if (!reduce) pulse(0.14);
            }}
            onFocus={() => setHoveredId(item.id)}
            onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
            onClick={() => onSelect(item.id)}
            className={`relative z-10 rounded-full transition-colors duration-300 select-none active:scale-[0.97] ${
              isActive
                ? "text-ink font-semibold"
                : isHovered
                  ? "text-ink"
                  : "text-ink/70 hover:text-ink"
            } ${itemClassName}`}
          >
            {/* Active convex liquid-glass lens capsule */}
            {isActive && (
              <motion.span
                layoutId={`${layoutPrefix}-active`}
                transition={
                  reduce
                    ? { duration: 0.01 }
                    : { type: "spring", stiffness: 330, damping: 27, mass: 0.72 }
                }
                className="liquid-lens-active pointer-events-none absolute inset-0 -z-10 rounded-full"
              />
            )}

            {/* Sliding liquid-glass hover droplet */}
            <AnimatePresence>
              {isHovered && !isActive && (
                <motion.span
                  layoutId={`${layoutPrefix}-hover`}
                  initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                  transition={
                    reduce
                      ? { duration: 0.01 }
                      : { type: "spring", stiffness: 380, damping: 28, mass: 0.6 }
                  }
                  className="liquid-lens-hover pointer-events-none absolute inset-0 -z-10 rounded-full"
                />
              )}
            </AnimatePresence>

            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Interactive single Liquid Glass pill (for standalone nav links/buttons like `← Hub`,
 * `Available for work ↗`, ecosystem links, etc.). Tracks pointer for live specular caustics.
 */
export function LiquidGlassPill({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const update = useCallback((clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    const py = Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100));
    el.style.setProperty("--mx", `${px.toFixed(1)}%`);
    el.style.setProperty("--my", `${py.toFixed(1)}%`);
  }, []);

  return (
    <div
      ref={ref}
      data-hovered={hovered ? "true" : "false"}
      onPointerEnter={(e) => {
        setHovered(true);
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => update(e.clientX, e.clientY)}
      onPointerLeave={() => {
        setHovered(false);
        if (ref.current) {
          ref.current.style.setProperty("--mx", "30%");
          ref.current.style.setProperty("--my", "0%");
        }
      }}
      className={`liquid-pill inline-flex rounded-full ${className}`}
    >
      {children}
    </div>
  );
}
