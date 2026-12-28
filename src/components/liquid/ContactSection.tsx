"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { portfolios } from "@/lib/portfolios";
import { pulse } from "@/lib/sceneState";
import { Magnetic } from "@/components/ui/Magnetic";
import { LiquidGlassPill } from "@/components/ui/LiquidGlassBar";

function useCairoTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: site.timezone,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const cairoTime = useCairoTime();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      pulse(0.6);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section id="contact" className="relative px-5 pt-24 pb-12 md:px-10 md:pt-36 md:pb-16">
      <div className="mx-auto max-w-[1440px]">
        <div data-reveal className="glass-strong rounded-[34px] p-7 md:p-12 lg:p-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="eyebrow mb-4 text-ink/60">04 — Contact</p>
              <h2 className="font-display text-[clamp(40px,6.5vw,94px)] leading-[0.88] font-extrabold tracking-[-0.045em] text-ink">
                Let&apos;s build
                <br />
                <span className="text-outline font-semibold">something real.</span>
              </h2>
              <p className="mt-5 max-w-[460px] text-[15.5px] leading-relaxed text-ink/75">
                Available for freelance websites, React &amp; Next.js front-end builds, and part-time remote work
                (evenings Cairo time).
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic strength={0.28}>
                  <a
                    href={`mailto:${site.email}`}
                    data-cursor="Email"
                    className="inline-flex items-center gap-3 rounded-full bg-ink px-6 py-4 text-[15px] font-medium text-white shadow-[0_20px_40px_-18px_rgba(14,17,22,0.5)] transition-colors hover:bg-[#1a2230]"
                  >
                    <span>{site.email}</span>
                    <span aria-hidden>↗</span>
                  </a>
                </Magnetic>

                <Magnetic strength={0.2}>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="rounded-full bg-white/80 px-5 py-4 font-mono text-[12px] font-medium tracking-[0.12em] text-ink uppercase ring-1 ring-ink/12 transition-colors hover:bg-white"
                  >
                    {copied ? "Copied ✓" : "Copy email"}
                  </button>
                </Magnetic>
              </div>
            </div>

            {/* Direct links & telemetry */}
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoTile label="GitHub" value="ansalking150" href={site.github} />
              <InfoTile label="LinkedIn" value="anas-ahmed" href={site.linkedin} />
              <InfoTile label="Location" value={site.location} sub={site.coords} />
              <InfoTile
                label="Local Time"
                value={cairoTime ? `${cairoTime} EET` : site.timezoneLabel}
                sub={site.timezoneLabel}
              />
            </div>
          </div>

          <div className="liquid-divider my-10" />

          {/* Portfolio ecosystem strip */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/"
                className="rounded-full bg-ink px-4 py-2 font-mono text-[11px] tracking-[0.16em] text-white uppercase transition-opacity hover:opacity-85"
              >
                ← Portfolio Hub
              </Link>
              {portfolios
                .filter((p) => p.external)
                .map((p) => (
                  <LiquidGlassPill key={p.id}>
                    <a
                      href={p.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.12em] text-ink/80 uppercase transition-colors hover:text-ink"
                    >
                      {p.index} {p.name} ↗
                    </a>
                  </LiquidGlassPill>
                ))}
            </div>

            <p className="font-mono text-[11px] tracking-[0.18em] text-ink/55 uppercase">
              {site.name} · 2026
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoTile({
  label,
  value,
  sub,
  href,
}: {
  label: string;
  value: string;
  sub?: string;
  href?: string;
}) {
  const content = (
    <>
      <p className="font-mono text-[10px] tracking-[0.22em] text-ink/50 uppercase">{label}</p>
      <p className="mt-1.5 font-display text-[17px] font-bold tracking-[-0.02em] text-ink">
        {value}
        {href && <span className="ml-1.5 text-ink/45">↗</span>}
      </p>
      {sub && <p className="mt-0.5 font-mono text-[10.5px] text-ink/55">{sub}</p>}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="block rounded-[20px] bg-white/60 p-4 ring-1 ring-white/80 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/85"
      >
        {content}
      </a>
    );
  }

  return <div className="rounded-[20px] bg-white/55 p-4 ring-1 ring-white/75">{content}</div>;
}
