"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { sceneState, pulse } from "@/lib/sceneState";
import { scroller } from "@/lib/scroll";

const SECTION_IDS = ["hero", "work", "about", "stack", "contact"] as const;

/**
 * Coordinates Lenis smooth scroll, GSAP ScrollTrigger camera scrubbing,
 * pointer telemetry for WebGL refraction/parallax, and entrance reveals.
 * Keeps React completely out of the per-frame loop.
 */
export function MotionBridge({ onSectionChange }: { onSectionChange?: (id: string) => void }) {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = mq.matches;
    sceneState.reducedMotion = reduced;

    // 1. Pointer tracking -> normalized [-1, 1] for WebGL camera parallax & cursor refraction
    let leaveTimer: ReturnType<typeof setTimeout> | null = null;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      sceneState.pointerActive = true;
      if (leaveTimer) {
        clearTimeout(leaveTimer);
        leaveTimer = null;
      }
    };
    const onPointerLeave = () => {
      leaveTimer = setTimeout(() => {
        sceneState.pointerActive = false;
      }, 300);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    // 2. Smooth scrolling via Lenis synced to GSAP ticker (skipped under reduced motion)
    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      scroller.lenis = lenis;

      lenis.on("scroll", (e) => {
        sceneState.velocity = e.velocity;
        ScrollTrigger.update();
      });

      tickerFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    // 3. Scroll-driven camera path (camT: 0 -> 4 across sections)
    const ctx = gsap.context(() => {
      const mainEl = document.getElementById("liquid-main");
      if (mainEl) {
        ScrollTrigger.create({
          trigger: mainEl,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? false : 0.6,
          onUpdate: (self) => {
            sceneState.camT = self.progress * (SECTION_IDS.length - 1);
          },
        });
      }

      // Section transition pulses + active nav tracking
      SECTION_IDS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => {
            onSectionChange?.(id);
            if (!reduced && idx > 0) pulse(0.55);
          },
          onEnterBack: () => {
            onSectionChange?.(id);
            if (!reduced) pulse(0.45);
          },
        });
      });

      // Scroll-revealed elements
      if (!reduced) {
        const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        reveals.forEach((el) => {
          const delay = Number(el.dataset.revealDelay || "0");
          gsap.fromTo(
            el,
            { y: 34, opacity: 0, filter: "blur(6px)" },
            {
              y: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 1.05,
              delay,
              ease: "expo.out",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            },
          );
        });

        // Liquid hairline dividers drawing horizontally
        const lines = gsap.utils.toArray<HTMLElement>("[data-draw-line]");
        lines.forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              duration: 1.2,
              ease: "expo.out",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                once: true,
              },
            },
          );
        });
      }
    });

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      if (leaveTimer) clearTimeout(leaveTimer);
      ctx.revert();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      if (lenis) {
        lenis.destroy();
        scroller.lenis = null;
      }
      sceneState.camT = 0;
      sceneState.velocity = 0;
      sceneState.hover = -1;
      sceneState.focus = 0;
    };
  }, [onSectionChange]);

  return null;
}
