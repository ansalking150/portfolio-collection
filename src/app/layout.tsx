import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { asset, basePath, site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(basePath ? "https://ansalking150.github.io" : site.url),
  title: {
    default: `${site.name} — Portfolio Index`,
    template: `%s — ${site.name}`,
  },
  description:
    "Anas Ahmed Hasan, frontend developer in Alexandria, Egypt. React & Next.js. Every version of my portfolio in one place.",
  authors: [{ name: site.fullName, url: site.github }],
  openGraph: {
    title: `${site.name} — Frontend Developer`,
    description: "React & Next.js. Every version of my portfolio in one place.",
    images: [asset("/previews/liquid-glass.jpg")],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-graphite text-white">{children}</body>
    </html>
  );
}
