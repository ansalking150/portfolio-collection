"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { projects, type Project } from "@/lib/projects";
import { lockScroll } from "@/lib/scroll";
import { pulse, sceneState } from "@/lib/sceneState";
import { Magnetic } from "@/components/ui/Magnetic";
import { ProjectMedia } from "./ProjectMedia";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Liquid-glass case study sheet.
 * Smoothly dollies the 3D camera forward (`sceneState.focus = 1`),
 * pulses the background ribbons, and lets the user step through all 6 projects
 * or open the standalone case study URL.
 */
export function ProjectDrawer({
  project,
  onClose,
  onSelect,
}: {
  project: Project | null;
  onClose: () => void;
  onSelect: (project: Project) => void;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!project) {
      sceneState.focus = 0;
      lockScroll(false);
      return;
    }

    const idx = projects.findIndex((p) => p.slug === project.slug);
    sceneState.focus = 1;
    sceneState.hover = idx;
    pulse(0.85);
    lockScroll(true);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onSelect(projects[(idx + 1) % projects.length]);
      if (e.key === "ArrowLeft") onSelect(projects[(idx - 1 + projects.length) % projects.length]);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      sceneState.focus = 0;
      sceneState.hover = -1;
      lockScroll(false);
    };
  }, [project, onClose, onSelect]);

  const idx = project ? projects.findIndex((p) => p.slug === project.slug) : -1;
  const prev = idx >= 0 ? projects[(idx - 1 + projects.length) % projects.length] : null;
  const next = idx >= 0 ? projects[(idx + 1) % projects.length] : null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-6 md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.01 : 0.35 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[#0c1420]/45 backdrop-blur-md"
            onClick={onClose}
            aria-hidden
          />

          {/* Liquid glass sheet */}
          <motion.div
            key={project.slug}
            data-lenis-prevent
            initial={reduce ? false : { opacity: 0, y: 44, scale: 0.96, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={reduce ? undefined : { opacity: 0, y: 28, scale: 0.97, filter: "blur(8px)" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="glass-strong relative z-10 max-h-[92dvh] w-full max-w-[1040px] overflow-y-auto rounded-[30px] p-5 text-ink md:p-8"
          >
            {/* Accent halo */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 right-10 -z-10 h-64 w-64 rounded-full opacity-40 blur-3xl"
              style={{ background: project.tint }}
            />

            {/* Top bar */}
            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10.5px] tracking-[0.2em] text-white uppercase">
                  {project.index} / 0{projects.length}
                </span>
                <span className="font-mono text-[11px] tracking-[0.18em] text-ink/60 uppercase">
                  {project.type}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/liquid-glass/work/${project.slug}`}
                  className="hidden rounded-full bg-white/75 px-3.5 py-1.5 font-mono text-[10.5px] tracking-[0.14em] text-ink/75 uppercase ring-1 ring-ink/10 transition-colors hover:bg-white hover:text-ink sm:inline-flex"
                >
                  Full Page ↗
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="grid h-9 w-9 place-items-center rounded-full bg-white/80 text-ink ring-1 ring-ink/10 transition-transform hover:scale-105"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Hero image */}
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[22px] ring-1 ring-black/10">
              <ProjectMedia project={project} sizes="(min-width: 1024px) 980px, 95vw" priority />
            </div>

            {/* Content split */}
            <div className="mt-7 grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
              <div>
                <h2
                  id="case-study-title"
                  className="font-display text-[clamp(30px,4vw,52px)] leading-[0.95] font-extrabold tracking-[-0.035em] text-ink"
                >
                  {project.title}
                  {project.titleAr && (
                    <span className="ml-3 font-sans text-[0.65em] font-medium text-ink/45" dir="rtl">
                      {project.titleAr}
                    </span>
                  )}
                </h2>

                <p className="mt-4 text-[16px] leading-relaxed text-ink/80">{project.summary}</p>

                <div className="mt-7">
                  <p className="eyebrow mb-3 text-ink/55">My Contribution</p>
                  <ul className="space-y-2.5">
                    {project.contribution.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink/85">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-deep" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Meta sidebar */}
              <div className="flex flex-col justify-between gap-6 rounded-[22px] bg-white/55 p-5 ring-1 ring-white/75">
                <dl className="space-y-4">
                  <MetaRow label="Role" value={project.role} />
                  <MetaRow label="Status" value={project.status} />
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.22em] text-ink/50 uppercase">Stack &amp; Focus</dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {project.stack.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-white px-2.5 py-1 font-mono text-[11px] text-ink/80 ring-1 ring-ink/10"
                        >
                          {s}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>

                {project.url ? (
                  <Magnetic strength={0.2}>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full items-center justify-between rounded-full bg-ink px-5 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#1a2230]"
                    >
                      <span>Open {project.urlLabel || "Live Site"}</span>
                      <span aria-hidden>↗</span>
                    </a>
                  </Magnetic>
                ) : (
                  <p className="rounded-2xl bg-ink/5 px-4 py-3 font-mono text-[11px] leading-relaxed text-ink/65">
                    Internal / private deployment — actively used day to day.
                  </p>
                )}
              </div>
            </div>

            {/* Prev / Next navigation */}
            {prev && next && (
              <div className="mt-8 flex items-center justify-between gap-4 border-t border-ink/10 pt-5">
                <button
                  type="button"
                  onClick={() => onSelect(prev)}
                  className="group inline-flex items-center gap-2 text-left text-[13.5px] font-medium text-ink/75 transition-colors hover:text-ink"
                >
                  <span className="transition-transform group-hover:-translate-x-1" aria-hidden>←</span>
                  <span>
                    <span className="block font-mono text-[9.5px] tracking-[0.2em] text-ink/45 uppercase">Previous</span>
                    {prev.title}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelect(next)}
                  className="group inline-flex items-center gap-2 text-right text-[13.5px] font-medium text-ink/75 transition-colors hover:text-ink"
                >
                  <span>
                    <span className="block font-mono text-[9.5px] tracking-[0.2em] text-ink/45 uppercase">Next</span>
                    {next.title}
                  </span>
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden>→</span>
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-ink/10 pb-3">
      <dt className="font-mono text-[10px] tracking-[0.22em] text-ink/50 uppercase">{label}</dt>
      <dd className="mt-1 text-[14px] font-medium text-ink">{value}</dd>
    </div>
  );
}
