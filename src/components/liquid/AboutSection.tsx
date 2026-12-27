"use client";

import { site } from "@/lib/site";

const CREDENTIALS = [
  { org: "ICPC", title: "Honorable Mention", detail: "August qualifier" },
  { org: "ICPC", title: "Participant", detail: "May online qualifier" },
  { org: "Cisco", title: "JavaScript Essentials 1", detail: "Networking Academy" },
  { org: "Cisco", title: "Python Essentials 1", detail: "Networking Academy" },
];

export function AboutSection() {
  return (
    <section id="about" className="relative px-5 py-24 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1440px]">
        <div data-reveal className="mb-10">
          <p className="eyebrow mb-3 text-ink/65">02 — About</p>
          <h2 className="max-w-[820px] font-display text-[clamp(34px,4.8vw,68px)] leading-[0.96] font-extrabold tracking-[-0.04em] text-ink">
            React and Next.js, mostly.{" "}
            <span className="text-outline font-semibold">Arabic-first layouts</span> are home turf.
          </h2>
        </div>

        <div data-draw-line className="liquid-divider mb-10" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:gap-8">
          {/* Primary bio card */}
          <div data-reveal className="glass-strong rounded-[30px] p-6 md:p-10">
            <div className="space-y-5 text-[clamp(15.5px,1.25vw,18px)] leading-[1.68] text-ink/85">
              <p>
                I&apos;m <strong className="font-semibold text-ink">{site.fullName}</strong>, a front-end developer in{" "}
                <strong className="font-semibold text-ink">{site.location}</strong>. Over the past two years I&apos;ve
                built and shipped production websites for businesses — including{" "}
                <strong className="font-semibold text-ink">GlobalTex</strong> and{" "}
                <strong className="font-semibold text-ink">Hegazy Tex</strong> — and I maintain the web presence for{" "}
                <strong className="font-semibold text-ink">PX Store</strong> on a monthly basis.
              </p>
              <p>
                I also build internal <strong className="font-semibold text-ink">Next.js systems</strong> for{" "}
                <strong className="font-semibold text-ink">Code Systems</strong>, the academy where I teach front-end
                (courses, attendance, fees, and sports-field booking), and I designed the UI/UX and built the front-end
                for <strong className="font-semibold text-ink">Tareeq</strong>, an accessibility map of Alexandria built
                with a team.
              </p>
              <p className="text-ink/75">
                I&apos;m finishing secondary school, so I take freelance and part-time remote work in the evenings Cairo
                time. I&apos;d rather ship something small and finished than something big and half-alive.
              </p>
            </div>

            <div className="mt-8 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-3">
              <Fact label="Based in" value={site.location} />
              <Fact label="Timezone" value={site.timezoneLabel} />
              <Fact label="Availability" value={site.availability} />
            </div>
          </div>

          {/* Right column: Currently + Also on record */}
          <div className="flex flex-col gap-6">
            <div data-reveal data-reveal-delay="0.08" className="glass-strong rounded-[28px] p-6 md:p-7">
              <p className="eyebrow mb-3 text-ink/55">Currently</p>
              <p className="text-[15.5px] leading-relaxed text-ink/85">
                Teaching front-end at <strong className="font-semibold text-ink">Code Systems</strong>, building its
                internal Next.js tools, and keeping <strong className="font-semibold text-ink">PX Store</strong>{" "}
                running month to month.
              </p>
            </div>

            <div data-reveal data-reveal-delay="0.14" className="glass-strong flex-1 rounded-[28px] p-6 md:p-7">
              <p className="eyebrow mb-4 text-ink/55">Also On Record</p>
              <ul className="divide-y divide-ink/10">
                {CREDENTIALS.map((c) => (
                  <li key={`${c.org}-${c.title}`} className="flex items-baseline justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-[14.5px] font-semibold text-ink">{c.title}</p>
                      <p className="text-[12px] text-ink/60">{c.detail}</p>
                    </div>
                    <span className="rounded-full bg-white/75 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.16em] text-ink/75 uppercase ring-1 ring-ink/8">
                      {c.org}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[10px] tracking-[0.22em] text-ink/50 uppercase">{label}</p>
      <p className="mt-1 text-[14px] font-semibold text-ink">{value}</p>
    </div>
  );
}
