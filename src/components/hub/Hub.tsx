"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { portfolios, type Portfolio } from "@/lib/portfolios";
import { asset, site } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

function useClock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: site.timezone });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

type Launch = { p: Portfolio; rect: DOMRect };

export default function Hub() {
  const [active, setActive] = useState(0);
  const [launch, setLaunch] = useState<Launch | null>(null);
  const router = useRouter();
  const reduce = useReducedMotion();
  const clock = useClock();
  const current = portfolios[active];

  // prefetch the in-app experience
  useEffect(() => {
    router.prefetch("/liquid-glass");
  }, [router]);

  // back/forward cache: clear launch overlay when returning from an external portfolio
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setLaunch(null);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const select = useCallback(
    (p: Portfolio, el: HTMLElement) => {
      if (launch) return;
      setLaunch({ p, rect: el.getBoundingClientRect() });
    },
    [launch],
  );

  const onLaunched = useCallback(() => {
    if (!launch) return;
    if (launch.p.external) window.location.assign(launch.p.href);
    else router.push(launch.p.href);
  }, [launch, router]);

  return (
    <main
      className="relative min-h-dvh overflow-hidden bg-graphite text-white selection:bg-white selection:text-black"
      style={{ ["--accent" as string]: current.accent }}
    >
      <Backdrop accent={current.accent} />
      <div className="grain" aria-hidden />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-[1680px] flex-col px-5 pt-5 pb-6 md:px-10 md:pt-7">
        {/* top bar */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
          className="flex items-center justify-between gap-6 border-b border-white/10 pb-4"
        >
          <div className="flex items-center gap-3">
            <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-white text-[13px] font-bold text-black">
              AA
            </span>
            <div className="leading-tight">
              <p className="font-display text-[15px] font-semibold tracking-tight">{site.fullName}</p>
              <p className="font-mono text-[10px] tracking-[0.22em] text-white/45 uppercase">Frontend · React / Next.js</p>
            </div>
          </div>
          <p className="hidden font-mono text-[11px] tracking-[0.3em] text-white/50 uppercase md:block">Portfolio Index</p>
          <div className="flex items-center gap-5 font-mono text-[11px] tracking-[0.18em] text-white/55 uppercase">
            <span className="hidden tabular-nums sm:inline" suppressHydrationWarning>
              ALX {clock || "--:--:--"}
            </span>
            <a className="transition-colors hover:text-white" href={site.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="hidden transition-colors hover:text-white sm:inline" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </motion.header>

        {/* headline row */}
        <section className="flex flex-col gap-5 pt-8 pb-6 md:flex-row md:items-end md:justify-between md:pt-[5vh] md:pb-[4vh]">
          <div className="min-w-0">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.8 }}
              className="eyebrow mb-3 text-white/45 md:mb-4"
            >
              Index — 04 versions
            </motion.p>
            <h1 className="font-display text-[clamp(32px,7.2vw,124px)] leading-[0.88] font-bold tracking-[-0.045em]">
              <RevealLine delay={0.3}>One developer,</RevealLine>
              <RevealLine delay={0.42}>
                <span className="text-outline-light">four</span> <span className="italic font-light">interpretations.</span>
              </RevealLine>
            </h1>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 md:flex-nowrap md:gap-10">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.9, ease: EASE }}
              className="max-w-[280px] text-[13.5px] leading-relaxed text-white/55 md:max-w-[300px] md:text-[14px]"
            >
              Each portfolio was built as its own design study. Hover to preview it live, click to step inside.
            </motion.p>
            <Counter index={active} />
          </div>
        </section>

        {/* panels */}
        <Panels active={active} setActive={setActive} onSelect={select} reduce={!!reduce} />

        {/* footer */}
        <footer className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-4 md:flex-row md:items-center md:justify-between">
          <AnimatePresence mode="wait">
            <motion.p
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="text-[14px] text-white/70"
            >
              <span className="mr-3 font-mono text-[11px] tracking-[0.25em] text-white/40">{current.index}</span>
              {current.description}
            </motion.p>
          </AnimatePresence>
          <p className="hidden font-mono text-[10px] tracking-[0.25em] text-white/40 uppercase lg:block">
            ← → to browse · Enter to open
          </p>
        </footer>
      </div>

      <AnimatePresence>{launch && <LaunchOverlay launch={launch} onDone={onLaunched} reduce={!!reduce} />}</AnimatePresence>
    </main>
  );
}

function RevealLine({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className="block"
        initial={{ y: "110%", rotate: 3 }}
        animate={{ y: "0%", rotate: 0 }}
        transition={{ duration: 1.2, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function Counter({ index }: { index: number }) {
  return (
    <div className="flex shrink-0 items-baseline gap-2 font-display font-bold tracking-tight" aria-hidden>
      <div className="relative h-[clamp(40px,6vw,96px)] w-[1.25em] overflow-hidden text-[clamp(40px,6vw,96px)] leading-none">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={index}
            className="absolute inset-0"
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {String(index + 1).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="font-mono text-sm text-white/40">/ 04</span>
    </div>
  );
}

function Backdrop({ accent }: { accent: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <motion.div
        className="absolute -inset-[20%] opacity-60 blur-3xl"
        animate={{
          background: `radial-gradient(40% 35% at 70% 65%, ${accent}33, transparent 70%), radial-gradient(35% 30% at 20% 30%, ${accent}1f, transparent 70%)`,
        }}
        transition={{ duration: 1.2, ease: EASE }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
          maskImage: "radial-gradient(80% 70% at 50% 50%, black, transparent)",
        }}
      />
    </div>
  );
}

/* -------------------------------- panels -------------------------------- */

function Panels({
  active,
  setActive,
  onSelect,
  reduce,
}: {
  active: number;
  setActive: (i: number) => void;
  onSelect: (p: Portfolio, el: HTMLElement) => void;
  reduce: boolean;
}) {
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next = (active + dir + portfolios.length) % portfolios.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      onKeyDown={onKey}
      className="flex flex-1 flex-col gap-4 md:min-h-[460px] md:flex-row md:gap-3 [perspective:1800px]"
      role="list"
    >
      {portfolios.map((p, i) => (
        <Panel
          key={p.id}
          p={p}
          i={i}
          active={active === i}
          setActive={setActive}
          onSelect={onSelect}
          reduce={reduce}
          refCb={(el) => {
            refs.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}

function Panel({
  p,
  i,
  active,
  setActive,
  onSelect,
  reduce,
  refCb,
}: {
  p: Portfolio;
  i: number;
  active: boolean;
  setActive: (i: number) => void;
  onSelect: (p: Portfolio, el: HTMLElement) => void;
  reduce: boolean;
  refCb: (el: HTMLAnchorElement | null) => void;
}) {
  const el = useRef<HTMLAnchorElement | null>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [4, -4]), { stiffness: 140, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-5, 5]), { stiffness: 140, damping: 20 });
  const gx = useTransform(mx, (v) => `${v * 100}%`);
  const gy = useTransform(my, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(60% 50% at ${gx} ${gy}, rgba(255,255,255,0.22), transparent 60%)`;
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [dwell, setDwell] = useState(false);

  // live preview after a short dwell; unmount when inactive to free the network
  useEffect(() => {
    if (!active || !p.live || !isDesktop || reduce) {
      setDwell(false);
      return;
    }
    const id = setTimeout(() => setDwell(true), 900);
    return () => clearTimeout(id);
  }, [active, p.live, isDesktop, reduce]);

  // mobile: the card nearest the viewport centre becomes active
  useEffect(() => {
    if (isDesktop || !el.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setActive(i);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    io.observe(el.current);
    return () => io.disconnect();
  }, [isDesktop, i, setActive]);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !el.current) return;
    const r = el.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // allow new-tab
    e.preventDefault();
    if (el.current) onSelect(p, el.current);
  };

  return (
    <motion.a
      role="listitem"
      ref={(node) => {
        el.current = node;
        refCb(node);
      }}
      href={p.external ? p.href : asset(p.href)}
      onClick={onClick}
      onMouseEnter={() => isDesktop && setActive(i)}
      onFocus={() => setActive(i)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-label={`${p.name} — ${p.codename}. ${p.description}`}
      initial={{ opacity: 0, y: 60, clipPath: "inset(18% 0% 0% 0% round 22px)" }}
      animate={{
        opacity: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0% round 22px)",
        flexGrow: isDesktop ? (active ? 3.4 : 1) : 1,
      }}
      transition={{
        opacity: { duration: 0.9, delay: 0.55 + i * 0.09 },
        y: { duration: 1.2, ease: EASE, delay: 0.55 + i * 0.09 },
        clipPath: { duration: 1.3, ease: EASE, delay: 0.55 + i * 0.09 },
        flexGrow: { type: "spring", stiffness: 120, damping: 22, mass: 0.9 },
      }}
      style={{
        rotateX: isDesktop && active && !reduce ? rx : 0,
        rotateY: isDesktop && active && !reduce ? ry : 0,
        transformStyle: "preserve-3d",
        flexBasis: 0,
      }}
      className="group relative block min-h-[62vh] overflow-hidden rounded-[22px] bg-graphite-2 outline-none ring-1 ring-white/10 transition-shadow duration-500 focus-visible:ring-2 focus-visible:ring-white md:min-h-0 md:min-w-[92px]"
    >
      {/* media */}
      <motion.div
        className="absolute inset-0"
        animate={{
          scale: active ? 1 : 1.12,
          filter: active ? "grayscale(0) brightness(1)" : "grayscale(0.85) brightness(0.45)",
        }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <Image
          src={asset(p.preview)}
          alt=""
          fill
          priority={i < 2}
          sizes="(min-width: 768px) 60vw, 100vw"
          className={`object-cover ${p.id === "liquid-glass" ? "object-center" : "object-top"}`}
        />
        {p.id === "liquid-glass" && !reduce && (
          <div className="absolute inset-0 animate-[sheen_7s_ease-in-out_infinite] bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.35)_50%,transparent_65%)] bg-[length:250%_100%] mix-blend-overlay" />
        )}
      </motion.div>

      {/* live iframe (scaled desktop viewport) */}
      {dwell && p.live && <LiveFrame src={p.live} />}

      {/* glare + grade */}
      <motion.div className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: glare }} />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,11,13,0.55)_0%,transparent_28%,transparent_45%,rgba(10,11,13,0.92)_100%)]" />

      {/* top meta */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4 md:p-5">
        <span className="font-mono text-[11px] tracking-[0.25em] text-white/70">{p.index}</span>
        <div className="flex items-center gap-2">
          {p.featured && (
            <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-black uppercase">Main</span>
          )}
          <span
            className={`rounded-full border border-white/25 bg-black/30 px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-white/80 uppercase backdrop-blur transition-opacity duration-400 ${
              active ? "opacity-100" : "opacity-0"
            }`}
          >
            {p.external ? (dwell ? "● Live preview" : "External") : "In this site"}
          </span>
        </div>
      </div>

      {/* collapsed vertical label */}
      <div
        aria-hidden
        className={`pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 transition-opacity duration-350 md:block ${
          active ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="block font-display text-[26px] font-semibold tracking-tight whitespace-nowrap text-white/85 [writing-mode:vertical-rl] rotate-180">
          {p.name}
        </span>
      </div>

      {/* expanded caption */}
      <div
        className={`absolute inset-x-0 bottom-0 p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:p-7 ${
          active || !isDesktop
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0"
        }`}
        style={{ transform: isDesktop && active ? "translateZ(40px)" : undefined }}
      >
        <p className="mb-2 font-mono text-[10.5px] tracking-[0.22em] text-white/60 uppercase md:text-[11px] md:tracking-[0.25em]">
          {p.codename} · {p.year}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3 md:gap-4">
          <h2 className="font-display text-[clamp(30px,5.4vw,92px)] leading-[0.86] font-bold tracking-[-0.04em]">{p.name}</h2>
          <span className="mb-1 inline-flex shrink-0 items-center gap-2.5 rounded-full bg-white py-2 pr-2 pl-4 text-[12.5px] font-medium text-black transition-transform duration-500 group-hover:translate-x-1 md:gap-3 md:py-2.5 md:pr-2.5 md:pl-5 md:text-[13px]">
            {p.external ? "Visit portfolio" : "Enter experience"}
            <span className="grid h-6 w-6 place-items-center rounded-full bg-black text-white md:h-7 md:w-7">
              <Arrow />
            </span>
          </span>
        </div>
        <ul className="mt-3.5 flex flex-wrap gap-1.5 md:mt-4 md:gap-2">
          {p.traits.map((t) => (
            <li key={t} className="rounded-full border border-white/20 px-2.5 py-1 text-[10.5px] text-white/75 md:px-3 md:text-[11px]">{t}</li>
          ))}
        </ul>
      </div>
    </motion.a>
  );
}

function LiveFrame({ src }: { src: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.max(e.contentRect.width / 1440, e.contentRect.height / 900)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <iframe
        src={src}
        title=""
        tabIndex={-1}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin"
        onLoad={() => setTimeout(() => setLoaded(true), 450)}
        className="absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-700"
        style={{ width: 1440, height: 900, transform: `scale(${scale})`, opacity: loaded ? 1 : 0 }}
      />
    </div>
  );
}

function LaunchOverlay({ launch, onDone, reduce }: { launch: Launch; onDone: () => void; reduce: boolean }) {
  const { p, rect } = launch;
  return (
    <motion.div
      className="fixed inset-0 z-[80]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      aria-live="polite"
    >
      <motion.div
        className="absolute overflow-hidden"
        initial={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height, borderRadius: 22 }}
        animate={{ top: 0, left: 0, width: "100vw", height: "100dvh", borderRadius: 0 }}
        transition={reduce ? { duration: 0.01 } : { duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => setTimeout(onDone, reduce ? 0 : 280)}
      >
        <Image src={asset(p.preview)} alt="" fill sizes="100vw" className={`object-cover ${p.id === "liquid-glass" ? "object-center" : "object-top"}`} />
        <motion.div
          className="absolute inset-0"
          style={{ background: p.surface === "light" ? "rgba(238,243,248,0.35)" : "rgba(10,11,13,0.55)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        />
        <motion.div
          className={`absolute inset-x-0 bottom-0 p-8 md:p-12 ${p.surface === "light" ? "text-ink" : "text-white"}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
        >
          <p className="font-mono text-[11px] tracking-[0.3em] uppercase opacity-70">Entering</p>
          <p className="font-display text-[clamp(48px,9vw,160px)] leading-[0.85] font-bold tracking-[-0.045em]">{p.name}</p>
          <motion.div
            className="mt-6 h-px origin-left bg-current"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M2 10L10 2M10 2H4M10 2V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useMediaQuery(q: string) {
  const [match, setMatch] = useState(true);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [q]);
  return match;
}
