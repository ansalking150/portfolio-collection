"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { projects, type Project } from "@/lib/projects";
import { pulse, sceneState } from "@/lib/sceneState";
import { useTilt } from "@/components/ui/useTilt";
import { ProjectMedia } from "./ProjectMedia";

type Filter = "all" | "client" | "product" | "agency";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All 05" },
  { id: "client", label: "Client Work" },
  { id: "product", label: "Product" },
  { id: "agency", label: "Agency & Teaching" },
];

function matchesFilter(p: Project, f: Filter) {
  if (f === "all") return true;
  if (f === "client") return p.slug === "px-store" || p.slug === "globaltex" || p.slug === "hegazy-tex";
  if (f === "product") return p.slug === "tareeq";
  return p.slug === "code-systems";
}

export function WorkSection({ onOpenProject }: { onOpenProject: (project: Project) => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = projects.filter((p) => matchesFilter(p, filter));

  return (
    <section id="work" className="relative px-5 py-24 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        {/* Section header */}
        <div
          data-reveal
          className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="eyebrow mb-3 text-ink/65">01 — Selected Projects</p>
            <h2 className="font-display text-[clamp(36px,5.4vw,76px)] leading-[0.92] font-extrabold tracking-[-0.04em] text-ink">
              Shipped work,
              <br />
              <span className="text-outline font-semibold">real users.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-[380px] text-[15px] leading-relaxed text-ink/75 md:text-right">
              Five live websites: production brand builds, an Alexandria accessibility map, ongoing monthly e-commerce maintenance, and an academy agency site.
            </p>

            {/* Filter bar */}
            <div className="glass inline-flex flex-wrap gap-1 rounded-full p-1.5" role="tablist" aria-label="Filter projects">
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => {
                      setFilter(f.id);
                      pulse(0.35);
                    }}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                      active ? "text-ink font-semibold" : "text-ink/65 hover:text-ink"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="work-filter-pill"
                        transition={{ type: "spring", stiffness: 280, damping: 28 }}
                        className="absolute inset-0 -z-10 rounded-full bg-white/85 shadow-sm"
                      />
                    )}
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div data-draw-line className="liquid-divider mb-12" />

        {/* Project cards grid: when an odd count is shown (5, 3, or 1), the lead card spans full width so there is never an orphan gap */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {visible.map((project, listIdx) => {
            const globalIndex = projects.findIndex((x) => x.slug === project.slug);
            const featuredWide = visible.length % 2 === 1 && listIdx === 0;
            return (
              <ProjectCard
                key={project.slug}
                project={project}
                index={globalIndex}
                wide={featuredWide}
                onOpen={() => onOpenProject(project)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  index,
  wide,
  onOpen,
}: {
  project: Project;
  index: number;
  wide: boolean;
  onOpen: () => void;
}) {
  const tilt = useTilt<HTMLElement>(wide ? 2.6 : 4);

  return (
    <motion.article
      layout
      data-reveal
      data-reveal-delay={(index % 2) * 0.08}
      className={`[perspective:1400px] ${wide ? "md:col-span-2" : ""}`}
    >
      <motion.div
        ref={tilt.ref as React.RefObject<HTMLDivElement>}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={() => {
          tilt.onPointerLeave();
          sceneState.hover = -1;
        }}
        onMouseEnter={() => {
          sceneState.hover = index;
          pulse(0.24);
        }}
        style={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
          transformStyle: "preserve-3d",
        }}
        className={`glass-strong group relative grid h-full overflow-hidden rounded-[28px] p-4 transition-shadow duration-500 hover:shadow-[0_40px_80px_-34px_rgba(16,32,58,0.42)] md:p-5 ${
          wide ? "grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.95fr] lg:items-center lg:gap-8" : "grid-cols-1 content-between"
        }`}
      >
        {/* Dynamic project-tinted glass rim glow on hover */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-16 -z-10 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-45"
          style={{
            background: `radial-gradient(50% 50% at 50% 35%, ${project.tint}, transparent 70%)`,
          }}
        />

        {/* Living preview viewport */}
        <button
          type="button"
          data-cursor="Inspect"
          onClick={onOpen}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-ink/5 text-left ring-1 ring-black/8"
        >
          <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
            <ProjectMedia
              project={project}
              sizes={wide ? "(min-width: 1024px) 60vw, 95vw" : "(min-width: 768px) 48vw, 95vw"}
              priority={wide}
            />
          </div>

          {/* Specular sheen sweep */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.22)_0%,transparent_35%,transparent_65%,rgba(255,255,255,0.14)_100%)] opacity-50 transition-opacity duration-500 group-hover:opacity-90"
          />

          {/* Top overlay badges */}
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="rounded-full bg-ink/75 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white uppercase backdrop-blur-md">
              {project.index} · {project.type}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-ink uppercase backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2eb85c]" aria-hidden />
              {project.video ? "Live · Reel" : "Live"}
            </span>
          </div>
        </button>

        {/* Details */}
        <div className={`flex flex-col justify-between ${wide ? "px-1.5 py-1 lg:pr-3" : "pt-5 px-1.5 pb-1"}`}>
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h3
                className={`font-display leading-tight font-bold tracking-[-0.03em] text-ink ${
                  wide ? "text-[clamp(28px,3.2vw,44px)]" : "text-[clamp(24px,2.2vw,32px)]"
                }`}
              >
                <button type="button" onClick={onOpen} className="text-left hover:opacity-80">
                  {project.title}
                  {project.titleAr && (
                    <span className="ml-2.5 font-sans text-[0.72em] font-medium text-ink/45" dir="rtl">
                      {project.titleAr}
                    </span>
                  )}
                </button>
              </h3>
              <span className="shrink-0 font-mono text-[10.5px] tracking-[0.14em] text-ink/55 uppercase">
                {project.role}
              </span>
            </div>

            <p className={`mt-3 leading-relaxed text-ink/75 ${wide ? "text-[16px]" : "text-[14.5px]"}`}>
              {project.summary}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.map((s) => (
                <li
                  key={s}
                  className="rounded-full bg-white/70 px-2.5 py-1 font-mono text-[10.5px] text-ink/75 ring-1 ring-ink/8"
                >
                  {s}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-3 py-1.5 font-mono text-[11px] font-medium text-ink/70 transition-colors hover:bg-white/75 hover:text-ink"
              >
                Visit ↗
              </a>
              <button
                type="button"
                onClick={onOpen}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-[12.5px] font-medium text-white transition-transform duration-300 group-hover:translate-x-0.5 hover:bg-[#1a2230]"
              >
                <span>Case Study</span>
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}
