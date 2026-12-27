/**
 * Real work only. Copy is sourced from Anas's own published portfolio
 * (Dual-mood-portfolio) — no invented metrics, clients, or results.
 */
export type ProjectArt =
  | "map"
  | "store"
  | "monogram"
  | "uniform"
  | "classroom"
  | "dashboard";

export type Project = {
  slug: string;
  index: string;
  title: string;
  titleAr?: string;
  kind: string; // short label shown in lists
  tags: string[];
  summary: string;
  role: string;
  type: string;
  status: string;
  stack: string[];
  contribution: string[];
  notes?: string;
  url?: string;
  urlLabel?: string;
  image?: string; // live screenshot in /public/previews
  art: ProjectArt;
  tint: string; // accent used for lighting on hover
};

export const projects: Project[] = [
  {
    slug: "tareeq",
    index: "01",
    title: "Tareeq",
    titleAr: "طريق",
    kind: "UI/UX · Front-end",
    tags: ["Team project", "UI / UX", "Front-end", "Leaflet"],
    summary:
      "An accessibility map of Alexandria. Places, pools, restrooms and parking rated for step-free access, filtered in one tap, with community submissions for spots that are missing.",
    role: "UI/UX & Front-end",
    type: "Team project · Product",
    status: "Live",
    stack: ["React", "Leaflet", "UI / UX"],
    contribution: [
      "Designed the UI/UX of the product.",
      "Built the front-end of the map, the filters and the place cards.",
      "The back-end and testing were built by the rest of the team.",
    ],
    url: "https://tareeq-rouge.vercel.app/",
    urlLabel: "tareeq-rouge.vercel.app",
    image: "/previews/tareeq.png",
    art: "map",
    tint: "#7fb4e6",
  },
  {
    slug: "px-store",
    index: "02",
    title: "PX Store",
    kind: "E-commerce · Ongoing",
    tags: ["Client work", "E-commerce", "Maintained monthly"],
    summary:
      "PlayStation store for Egypt: games, consoles, accessories and subscriptions, priced in EGP and checked out over WhatsApp.",
    role: "Front-end · Maintenance",
    type: "Client project · Ongoing",
    status: "Maintained every month since June 2026",
    stack: ["Front-end", "E-commerce", "WhatsApp checkout"],
    contribution: [
      "Keeps the store's site running month to month.",
      "Monthly updates to catalogue and content.",
    ],
    url: "https://www.1pxstore.com/",
    urlLabel: "1pxstore.com",
    image: "/previews/px-store.png",
    art: "store",
    tint: "#4f7dd8",
  },
  {
    slug: "globaltex",
    index: "03",
    title: "GlobalTex",
    kind: "Brand site · 3D & motion",
    tags: ["Client work", "3D & motion", "Arabic-first"],
    summary:
      "Arabic-first production site for a uniform and safety-wear manufacturer, built around 3D and scroll-driven motion.",
    role: "Front-end",
    type: "Client website",
    status: "Live",
    stack: ["Arabic-first layout", "3D", "Scroll-driven motion"],
    contribution: [
      "Built an Arabic-first production website.",
      "Composed the experience around 3D and scroll-driven motion.",
    ],
    url: "https://www.global1tex.com/",
    urlLabel: "global1tex.com",
    art: "monogram",
    tint: "#9db7c9",
  },
  {
    slug: "hegazy-tex",
    index: "04",
    title: "Hegazy Tex",
    kind: "Production · Bilingual",
    tags: ["Client work", "Bilingual", "Catalogue"],
    summary:
      "Bilingual site for an industrial uniform manufacturer: catalogue, capabilities, company profile PDF and quote requests.",
    role: "Front-end",
    type: "Production website",
    status: "Live",
    stack: ["Bilingual AR / EN", "Catalogue", "Quote requests"],
    contribution: [
      "Built the bilingual production site.",
      "Catalogue, capabilities, company profile PDF and quote-request flow.",
    ],
    url: "https://www.hegazytexgroup.com/",
    urlLabel: "hegazytexgroup.com",
    art: "uniform",
    tint: "#c9b48f",
  },
  {
    slug: "code-systems",
    index: "05",
    title: "Code Systems",
    kind: "Site · Teaching",
    tags: ["Website", "Teaching", "Academy"],
    summary:
      "Website and teaching for Code Systems, the academy where I teach front-end.",
    role: "Website & Front-end instructor",
    type: "Website · Teaching",
    status: "Ongoing",
    stack: ["Website", "Front-end teaching"],
    contribution: [
      "Teaching front-end at the academy.",
      "Website work for the academy.",
    ],
    art: "classroom",
    tint: "#e0a64f",
  },
  {
    slug: "academy-os",
    index: "06",
    title: "Academy OS",
    kind: "Internal systems · Next.js",
    tags: ["Internal", "Next.js", "Daily use"],
    summary:
      "Internal Next.js systems for the same client. Less photogenic, still in use every day.",
    role: "Front-end · Next.js",
    type: "Internal systems",
    status: "In daily use",
    stack: ["Next.js"],
    contribution: [
      "Code Systems / Academy — management system for an academy: courses, attendance and fees.",
      "Code Systems / Fields — booking and management for sports fields (ملاعب), same stack, same client.",
    ],
    art: "dashboard",
    tint: "#8a93a6",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
