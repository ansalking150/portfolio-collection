"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/lib/site";
import { scrollToId } from "@/lib/scroll";
import { pulse } from "@/lib/sceneState";
import { Magnetic } from "@/components/ui/Magnetic";
import { LiquidGlassBar, LiquidGlassPill } from "@/components/ui/LiquidGlassBar";

const NAV_ITEMS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

export function Navbar({
  activeSection,
  inspectMode,
  onToggleInspect,
}: {
  activeSection: string;
  inspectMode: boolean;
  onToggleInspect: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (id: string) => {
    setMenuOpen(false);
    pulse(0.65);
    scrollToId(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-10 md:pt-6">
      <motion.nav
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Primary navigation"
        className="mx-auto flex max-w-[1440px] items-center justify-between gap-4"
      >
        {/* Left: brand + link back to Portfolio Hub */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate("hero")}
            className="font-display text-[19px] font-bold tracking-[-0.03em] text-ink transition-opacity hover:opacity-75"
          >
            {site.name}
          </button>
          <LiquidGlassPill className="hidden sm:inline-flex">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-ink/80 uppercase transition-colors hover:text-ink"
              title="Back to Portfolio Hub (all 4 versions)"
            >
              <span aria-hidden>←</span>
              <span>Hub</span>
            </Link>
          </LiquidGlassPill>
        </div>

        {/* Center: Liquid Glass interactive section navbar */}
        <motion.div
          animate={{ opacity: inspectMode ? 0 : 1, pointerEvents: inspectMode ? "none" : "auto" }}
          transition={{ duration: 0.4 }}
          className="hidden md:block"
        >
          <LiquidGlassBar
            items={NAV_ITEMS}
            activeId={activeSection}
            onSelect={navigate}
            layoutPrefix="top-nav"
            ariaLabel="Page sections"
            itemClassName="px-4 py-1.5 text-[13.5px] font-medium"
          />
        </motion.div>

        {/* Right: availability pill or exit inspect mode + mobile menu button */}
        <div className="flex items-center gap-2">
          {inspectMode ? (
            <LiquidGlassPill>
              <button
                type="button"
                onClick={onToggleInspect}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-ink"
              >
                <span>Return to UI</span>
                <span className="font-mono text-[11px] opacity-60">ESC</span>
              </button>
            </LiquidGlassPill>
          ) : (
            <Magnetic strength={0.28}>
              <LiquidGlassPill>
                <button
                  type="button"
                  onClick={() => navigate("contact")}
                  className="group inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13px] font-medium text-ink"
                >
                  <span
                    className="h-2 w-2 rounded-full bg-[#2eb85c] animate-[pulse-dot_2.4s_ease-in-out_infinite]"
                    aria-hidden
                  />
                  <span className="hidden sm:inline">Available for work</span>
                  <span className="sm:hidden">Contact</span>
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 12 12"
                    fill="none"
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden
                  >
                    <path
                      d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </LiquidGlassPill>
            </Magnetic>
          )}

          {/* Mobile menu button */}
          {!inspectMode && (
            <LiquidGlassPill className="md:hidden">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-label="Toggle navigation menu"
                className="grid h-9 w-9 place-items-center rounded-full text-ink"
              >
                <span className="flex flex-col gap-1.5">
                  <span
                    className={`block h-[1.5px] w-4 bg-ink transition-transform duration-300 ${
                      menuOpen ? "translate-y-[3.75px] rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`block h-[1.5px] w-4 bg-ink transition-transform duration-300 ${
                      menuOpen ? "-translate-y-[3.75px] -rotate-45" : ""
                    }`}
                  />
                </span>
              </button>
            </LiquidGlassPill>
          )}
        </div>
      </motion.nav>

      {/* Mobile glass sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong mx-auto mt-3 max-w-[1440px] rounded-[24px] p-4 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-left font-display text-lg font-semibold text-ink transition-all ${
                      isActive ? "liquid-lens-active" : "hover:bg-white/60 active:scale-[0.98]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-ink/45">→</span>
                  </button>
                );
              })}
              <div className="liquid-divider my-2" />
              <Link
                href="/"
                className="flex items-center justify-between rounded-2xl px-4 py-3 font-mono text-xs tracking-[0.18em] text-ink/75 uppercase hover:bg-white/60"
              >
                <span>← Back to Portfolio Hub (04)</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
