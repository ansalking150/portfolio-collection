import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-graphite px-6 text-white">
      <div className="max-w-md text-center">
        <p className="eyebrow text-white/50">404 — Not Found</p>
        <h1 className="mt-4 font-display text-5xl font-bold tracking-[-0.04em]">Page not found.</h1>
        <p className="mt-3 text-sm text-white/60">
          Return to the Portfolio Hub or step directly into Liquid Glass.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
          >
            Portfolio Hub
          </Link>
          <Link
            href="/liquid-glass"
            className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Liquid Glass
          </Link>
        </div>
      </div>
    </main>
  );
}
