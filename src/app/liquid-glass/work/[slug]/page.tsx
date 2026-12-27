import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProject, projects } from "@/lib/projects";
import { asset, site } from "@/lib/site";
import { ProjectMedia } from "@/components/liquid/ProjectMedia";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${project.title} — Case Study`,
    description: project.summary,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const idx = projects.findIndex((p) => p.slug === project.slug);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#dce6f2] text-ink">
      {/* Lightweight atmospheric poster backdrop for fast case study loads */}
      <div className="fixed inset-0 z-0" aria-hidden>
        <Image src={asset("/poster.jpg")} alt="" fill priority sizes="100vw" className="object-cover object-center opacity-70" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(235,243,252,0.72) 0%, rgba(235,243,252,0.55) 50%, rgba(226,220,210,0.75) 100%)",
          }}
        />
      </div>

      <main className="relative z-10 mx-auto max-w-[1120px] px-5 pt-8 pb-16 md:px-10 md:pt-12">
        <header className="mb-10 flex items-center justify-between gap-4">
          <Link
            href="/liquid-glass#work"
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-medium tracking-[0.16em] text-ink uppercase transition-colors hover:bg-white/65"
          >
            <span aria-hidden>←</span>
            <span>Back to Liquid Glass</span>
          </Link>

          <Link
            href="/"
            className="font-mono text-[11px] tracking-[0.2em] text-ink/65 uppercase transition-colors hover:text-ink"
          >
            Portfolio Hub
          </Link>
        </header>

        <article className="glass-strong rounded-[32px] p-6 md:p-10">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10.5px] tracking-[0.2em] text-white uppercase">
              {project.index} / 0{projects.length}
            </span>
            <span className="font-mono text-[11px] tracking-[0.2em] text-ink/60 uppercase">{project.type}</span>
          </div>

          <h1 className="font-display text-[clamp(36px,6vw,74px)] leading-[0.92] font-extrabold tracking-[-0.04em] text-ink">
            {project.title}
            {project.titleAr && (
              <span className="ml-3 font-sans text-[0.62em] font-medium text-ink/45" dir="rtl">
                {project.titleAr}
              </span>
            )}
          </h1>

          <p className="mt-4 max-w-[680px] text-[17px] leading-relaxed text-ink/80">{project.summary}</p>

          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-[22px] ring-1 ring-black/10">
            <ProjectMedia project={project} sizes="(min-width: 1024px) 1040px, 95vw" priority />
          </div>

          <div className="mt-9 grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h2 className="eyebrow mb-4 text-ink/55">Contribution &amp; Scope</h2>
              <ul className="space-y-3">
                {project.contribution.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-[15.5px] leading-relaxed text-ink/85">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-deep" aria-hidden />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between gap-6 rounded-[24px] bg-white/60 p-6 ring-1 ring-white/80">
              <dl className="space-y-4">
                <div className="border-b border-ink/10 pb-3">
                  <dt className="font-mono text-[10px] tracking-[0.22em] text-ink/50 uppercase">Role</dt>
                  <dd className="mt-1 text-[14.5px] font-semibold text-ink">{project.role}</dd>
                </div>
                <div className="border-b border-ink/10 pb-3">
                  <dt className="font-mono text-[10px] tracking-[0.22em] text-ink/50 uppercase">Status</dt>
                  <dd className="mt-1 text-[14.5px] font-semibold text-ink">{project.status}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.22em] text-ink/50 uppercase">Stack</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-white px-3 py-1 font-mono text-[11px] text-ink/80 ring-1 ring-ink/10"
                      >
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>

              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-between rounded-full bg-ink px-5 py-3.5 text-[14px] font-medium text-white transition-colors hover:bg-[#1a2230]"
                >
                  <span>Visit {project.urlLabel}</span>
                  <span aria-hidden>↗</span>
                </a>
              ) : (
                <p className="rounded-2xl bg-ink/5 px-4 py-3 font-mono text-[11px] text-ink/65">
                  Private internal system used daily.
                </p>
              )}
            </div>
          </div>

          <nav className="mt-10 flex items-center justify-between gap-4 border-t border-ink/10 pt-6" aria-label="Case study pagination">
            <Link
              href={`/liquid-glass/work/${prev.slug}`}
              className="group inline-flex items-center gap-2 text-[14px] font-medium text-ink/75 hover:text-ink"
            >
              <span className="transition-transform group-hover:-translate-x-1" aria-hidden>←</span>
              <span>
                <span className="block font-mono text-[9.5px] tracking-[0.2em] text-ink/45 uppercase">Previous</span>
                {prev.title}
              </span>
            </Link>

            <Link
              href={`/liquid-glass/work/${next.slug}`}
              className="group inline-flex items-center gap-2 text-right text-[14px] font-medium text-ink/75 hover:text-ink"
            >
              <span>
                <span className="block font-mono text-[9.5px] tracking-[0.2em] text-ink/45 uppercase">Next</span>
                {next.title}
              </span>
              <span className="transition-transform group-hover:translate-x-1" aria-hidden>→</span>
            </Link>
          </nav>
        </article>

        <footer className="mt-8 text-center font-mono text-[11px] tracking-[0.2em] text-ink/55 uppercase">
          {site.fullName} · {site.location}
        </footer>
      </main>
    </div>
  );
}
