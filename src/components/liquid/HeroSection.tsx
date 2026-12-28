"use client";

import { motion, useReducedMotion } from "motion/react";
import { projects, type Project } from "@/lib/projects";
import { site } from "@/lib/site";
import { pulse, sceneState } from "@/lib/sceneState";
import { scrollToId } from "@/lib/scroll";
import { Magnetic } from "@/components/ui/Magnetic";
import { LiquidGlassPill } from "@/components/ui/LiquidGlassBar";
import { useTilt } from "@/components/ui/useTilt";
import { ProjectMedia } from "./ProjectMedia";

const EASE = [0.22, 1, 0.36, 1] as const;

const HERO_CHIPS = [
  { label: "React", icon: "⚛" },
  { label: "Next.js", icon: "N" },
  { label: "UI/UX", icon: "◈" },
  { label: "Motion", icon: "∿" },
  { label: "Arabic RTL", icon: "◎" },
];

export function HeroSection({
  onOpenProject,
  onToggleInspect,
}: {
  onOpenProject: (project: Project) => void;
  onToggleInspect: () => void;
}) {
  const reduce = useReducedMotion();
  const panelTilt = useTilt<HTMLDivElement>(4.5);

  return (
    <section
      id="hero"
      className="relative flex min-h-dvh flex-col justify-between px-5 pt-28 pb-7 md:px-10 md:pt-32 md:pb-8"
    >
      {/* Main hero split: airy left typography + floating right liquid-glass index */}
      <div className="mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,430px)] lg:gap-12">
        {/* Left editorial column */}
        <div className="min-w-0 max-w-[660px]">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: EASE, delay: 0.1 }}
            className="eyebrow mb-4 text-ink/70"
          >
            {site.name}
          </motion.p>

          <h1 className="font-display text-[clamp(42px,8vw,116px)] leading-[0.88] font-extrabold tracking-[-0.045em] text-ink">
            <span className="block overflow-hidden pb-[0.04em]">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "108%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 1.05, ease: EASE, delay: 0.18 }}
              >
                Frontend
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span
                className="text-outline block font-semibold tracking-[-0.035em]"
                initial={reduce ? false : { y: "108%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.28 }}
              >
                Developer
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.42 }}
            className="mt-5 max-w-[440px] text-[clamp(16px,1.4vw,20px)] leading-[1.45] font-normal text-ink/80"
          >
            Designing digital experiences with React &amp; Next.js — built for real businesses, bilingual RTL interfaces, and fluid motion.
          </motion.p>

          {/* Glass skill chips */}
          <motion.ul
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.52 }}
            className="mt-7 flex flex-wrap gap-2"
            aria-label="Core focus areas"
          >
            {HERO_CHIPS.map((chip) => (
              <li key={chip.label}>
                <LiquidGlassPill>
                  <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-ink">
                    <span className="font-mono text-[11px] text-sky-deep" aria-hidden>
                      {chip.icon}
                    </span>
                    <span>{chip.label}</span>
                  </span>
                </LiquidGlassPill>
              </li>
            ))}
          </motion.ul>

          {/* CTA Row */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: EASE, delay: 0.62 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Magnetic strength={0.32}>
              <button
                type="button"
                data-cursor="Explore"
                onClick={() => {
                  pulse(0.8);
                  scrollToId("work");
                }}
                className="group inline-flex items-center gap-4 rounded-full bg-ink px-7 py-4 text-[15px] font-medium text-white shadow-[0_20px_40px_-16px_rgba(14,17,22,0.55)] transition-all duration-300 hover:bg-[#1a2230]"
              >
                <span>View Projects</span>
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
                  →
                </span>
              </button>
            </Magnetic>

            <Magnetic strength={0.22}>
              <button
                type="button"
                onClick={onToggleInspect}
                className="group inline-flex items-center gap-3 rounded-full py-2 pr-4 pl-2 text-left transition-opacity hover:opacity-90"
              >
                <span className="glass grid h-11 w-11 place-items-center rounded-full text-ink transition-transform duration-300 group-hover:scale-105">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" />
                    <circle cx="8" cy="8" r="1.8" fill="currentColor" />
                  </svg>
                </span>
                <span className="leading-tight">
                  <span className="block text-[13.5px] font-medium text-ink">Inspect 3D</span>
                  <span className="block font-mono text-[10.5px] text-ink/55">Hide UI · play with glass</span>
                </span>
              </button>
            </Magnetic>
          </motion.div>
        </div>

        {/* Right floating Liquid Glass Selected Works card (art direction focal panel) */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.45 }}
          className="min-w-0 [perspective:1400px]"
        >
          <motion.div
            ref={panelTilt.ref}
            onPointerMove={panelTilt.onPointerMove}
            onPointerLeave={() => {
              panelTilt.onPointerLeave();
              sceneState.hover = -1;
            }}
            style={{
              rotateX: panelTilt.rotateX,
              rotateY: panelTilt.rotateY,
              transformStyle: "preserve-3d",
            }}
            className="glass rounded-[30px] p-5 md:p-6"
          >
            <div className="mb-3 flex items-center justify-between px-1.5">
              <span className="eyebrow text-ink/70">Selected Works</span>
              <span className="font-mono text-[10.5px] tracking-[0.24em] text-ink/55 uppercase">
                0{projects.length} Projects
              </span>
            </div>

            <div className="liquid-divider mb-2" />

            <ul className="divide-y divide-white/40">
              {projects.map((project, idx) => (
                <li key={project.slug}>
                  <button
                    type="button"
                    data-cursor="Open"
                    onClick={() => onOpenProject(project)}
                    onMouseEnter={() => {
                      sceneState.hover = idx;
                      pulse(0.28);
                    }}
                    onFocus={() => {
                      sceneState.hover = idx;
                    }}
                    className="group flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-left transition-all duration-300 hover:bg-white/45"
                  >
                    <span className="w-6 font-mono text-[11px] font-medium text-ink/50 tabular-nums">
                      {project.index}
                    </span>

                    <div className="relative h-12 w-[76px] shrink-0 overflow-hidden rounded-[10px] ring-1 ring-black/10 transition-transform duration-500 group-hover:scale-[1.06]">
                      <ProjectMedia project={project} sizes="96px" priority={idx < 3} compact />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[16px] leading-tight font-bold tracking-[-0.02em] text-ink">
                        {project.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[9.5px] tracking-[0.14em] text-ink/60 uppercase">
                        {project.kind}
                      </p>
                    </div>

                    <span
                      className="pr-1 text-ink/55 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink"
                      aria-hidden
                    >
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom architectural metadata bar */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.72 }}
        className="mx-auto mt-10 flex w-full max-w-[1440px] flex-col gap-5 rounded-[22px] bg-ink/55 px-5 py-4 text-white backdrop-blur-xl ring-1 ring-white/20 md:flex-row md:items-center md:justify-between md:bg-ink/45 md:px-7"
      >
        <div className="grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:items-center sm:gap-8">
          <Stat dot value="05" label="Live Projects" />
          <Stat value="04" label="Client & Agency Sites" />
          <Stat value="01" label="City Product" />
          <Stat value="2 Years" label="Production Web Work" />
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-white/80">
          <span className="h-1.5 w-1.5 rounded-full bg-sky" aria-hidden />
          <span>{site.locationShort}</span>
          <span className="opacity-45">|</span>
          <span className="tabular-nums opacity-75">{site.coords}</span>
        </div>
      </motion.div>
    </section>
  );
}

function Stat({ value, label, dot }: { value: string; label: string; dot?: boolean }) {
  return (
    <div className="flex items-start gap-2.5 border-l border-white/15 pl-3.5 first:border-l-0 first:pl-0">
      {dot && <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden />}
      <div className="leading-tight">
        <p className="font-display text-[17px] font-bold tracking-tight text-white tabular-nums">{value}</p>
        <p className="mt-0.5 text-[11.5px] text-white/65">{label}</p>
      </div>
    </div>
  );
}
