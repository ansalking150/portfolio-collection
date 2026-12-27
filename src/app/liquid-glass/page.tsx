import type { Metadata } from "next";
import LiquidPortfolio from "@/components/liquid/LiquidPortfolio";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Liquid Glass",
  description: `${site.fullName} — Frontend Developer specializing in React & Next.js. Organic architecture meets liquid glass.`,
};

export default function LiquidGlassPage() {
  return <LiquidPortfolio />;
}
