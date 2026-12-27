export type Portfolio = {
  id: string;
  index: string;
  name: string;
  codename: string;
  year: string;
  description: string;
  traits: string[];
  href: string;
  external: boolean;
  preview: string;
  /** Live iframe preview (desktop, on dwell). Omitted for heavy WebGL pages. */
  live?: string;
  accent: string;
  surface: "light" | "dark";
  featured?: boolean;
};

export const portfolios: Portfolio[] = [
  {
    id: "liquid-glass",
    index: "01",
    name: "Liquid Glass",
    codename: "Organic architecture × refraction",
    year: "2026",
    description:
      "Real-time 3D: chrome and glass ribbons over sculpted dunes, cursor refraction and a scroll-driven camera.",
    traits: ["Three.js", "R3F", "GSAP", "Next.js"],
    href: "/liquid-glass",
    external: false,
    preview: "/previews/liquid-glass.jpg",
    accent: "#8fb8e8",
    surface: "light",
    featured: true,
  },
  {
    id: "dual-mood",
    index: "02",
    name: "Dual Mood",
    codename: "Editorial · light / dark",
    year: "2026",
    description:
      "Quiet editorial layout with a light and a dark mood. “Interfaces that hold up.”",
    traits: ["Next.js", "Theme switch", "Typography"],
    href: "https://ansalking150.github.io/Dual-mood-portfolio/",
    external: true,
    preview: "/previews/pf-dual-mood.png",
    live: "https://ansalking150.github.io/Dual-mood-portfolio/",
    accent: "#e9e7e2",
    surface: "light",
  },
  {
    id: "cars-loving",
    index: "03",
    name: "Drift",
    codename: "Car-loving developer · HUD",
    year: "2025",
    description:
      "Motorsport HUD aesthetic: carbon helmet scan, biometric overlays, scroll to drift.",
    traits: ["React", "Vite", "Motion"],
    href: "https://ansalking150.github.io/cars-loving-portfolio/",
    external: true,
    preview: "/previews/pf-cars.png",
    live: "https://ansalking150.github.io/cars-loving-portfolio/",
    accent: "#e11d2e",
    surface: "dark",
  },
  {
    id: "origin",
    index: "04",
    name: "Origin",
    codename: "Bilingual · EN / عربي",
    year: "2025",
    description:
      "The first one. Dark and red, bilingual, with skills, services and projects in one scroll.",
    traits: ["React", "Vite", "Arabic RTL"],
    href: "https://ansalking150.github.io/my-portfolio-/",
    external: true,
    preview: "/previews/pf-origin.png",
    live: "https://ansalking150.github.io/my-portfolio-/",
    accent: "#ff3b30",
    surface: "dark",
  },
];
