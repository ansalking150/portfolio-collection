"use client";

import { motion } from "motion/react";
import { useTilt } from "@/components/ui/useTilt";

const GROUPS = [
  {
    index: "01",
    title: "Frameworks & Core",
    caption: "Production applications and internal systems.",
    items: [
      { name: "React", note: "Component systems & interactive UIs" },
      { name: "Next.js", note: "App Router, production sites & internal tools" },
      { name: "TypeScript", note: "Type-safe interfaces & app architecture" },
      { name: "JavaScript", note: "ESNext, browser APIs & state" },
      { name: "HTML & CSS", note: "Semantic markup & modern layout" },
    ],
  },
  {
    index: "02",
    title: "Interface & Motion",
    caption: "Visual craft, bilingual layouts, and physical motion.",
    items: [
      { name: "Tailwind CSS", note: "Design systems & responsive layouts" },
      { name: "Arabic-first / RTL", note: "Bilingual AR/EN typography & flow" },
      { name: "UI / UX Design", note: "Information hierarchy, flows & Figma" },
      { name: "Three.js & R3F", note: "Interactive 3D surfaces & shaders" },
      { name: "GSAP & Motion", note: "ScrollTrigger choreography & spring physics" },
    ],
  },
  {
    index: "03",
    title: "Maps & Tooling",
    caption: "Supporting libraries and daily workflow.",
    items: [
      { name: "Leaflet", note: "Interactive city maps & filtering (Tareeq)" },
      { name: "Git & GitHub", note: "Version control & team collaboration" },
      { name: "Figma", note: "Prototyping, layout & handoff" },
      { name: "Python basics", note: "Foundational scripting & problem solving" },
    ],
  },
];

export function StackSection() {
  return (
    <section id="stack" className="relative px-5 py-24 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        <div data-reveal className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-3 text-ink/65">03 — Technical Stack</p>
            <h2 className="font-display text-[clamp(34px,5vw,72px)] leading-[0.92] font-extrabold tracking-[-0.04em] text-ink">
              Tools I ship with
              <br />
              <span className="text-outline font-semibold">every week.</span>
            </h2>
          </div>
          <p className="max-w-[380px] text-[15px] leading-relaxed text-ink/75 md:text-right">
            A focused front-end stack centered on React, Next.js, bilingual RTL interfaces, and intentional motion.
          </p>
        </div>

        <div data-draw-line className="liquid-divider mb-12" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
          {GROUPS.map((group, idx) => (
            <StackCard key={group.index} group={group} delay={idx * 0.08} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StackCard({
  group,
  delay,
}: {
  group: (typeof GROUPS)[number];
  delay: number;
}) {
  const tilt = useTilt<HTMLDivElement>(3.5);

  return (
    <div data-reveal data-reveal-delay={delay} className="[perspective:1200px]">
      <motion.div
        ref={tilt.ref}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        style={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
          transformStyle: "preserve-3d",
        }}
        className="glass-strong flex h-full flex-col rounded-[28px] p-6 md:p-7"
      >
        <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-ink/10 pb-4">
          <div>
            <h3 className="font-display text-[24px] font-bold tracking-[-0.03em] text-ink">{group.title}</h3>
            <p className="mt-1 text-[13px] text-ink/65">{group.caption}</p>
          </div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-ink/45">{group.index}</span>
        </div>

        <ul className="divide-y divide-ink/8">
          {group.items.map((item) => (
            <li key={item.name} className="group flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <span className="font-display text-[16px] font-semibold text-ink transition-transform duration-300 group-hover:translate-x-1">
                {item.name}
              </span>
              <span className="text-right text-[12px] text-ink/60">{item.note}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
