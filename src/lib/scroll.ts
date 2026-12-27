"use client";

import type Lenis from "lenis";

/** Module-level handle so any component can drive / pause the smooth scroller. */
export const scroller: { lenis: Lenis | null } = { lenis: null };

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (scroller.lenis) {
    scroller.lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  } else {
    el.scrollIntoView({ behavior: "auto", block: "start" });
  }
}

export function lockScroll(lock: boolean) {
  if (scroller.lenis) {
    if (lock) scroller.lenis.stop();
    else scroller.lenis.start();
  }
  document.documentElement.style.overflow = lock ? "hidden" : "";
}
