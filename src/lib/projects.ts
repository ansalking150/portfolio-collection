/**
 * Real work only — 5 live websites.
 * Copy is sourced from Anas's own published portfolio — no invented metrics or history.
 */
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
  url: string;
  urlLabel: string;
  image: string; // crisp poster / preview image in /public/previews
  video?: string; // optimized looping intro video in /public/previews
  tint: string; // accent used for 3D scene lighting on hover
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
    video: "/previews/px-store.mp4",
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
    image: "/previews/globaltex.jpg",
    video: "/previews/globaltex.mp4",
    tint: "#5cc8e6",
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
    image: "/previews/hegazy-tex.jpg",
    video: "/previews/hegazy-tex.mp4",
    tint: "#c9b48f",
  },
  {
    slug: "code-systems",
    index: "05",
    title: "Code Systems",
    kind: "Website · Teaching",
    tags: ["Website", "Teaching", "Academy"],
    summary:
      "Website and front-end teaching for Code Systems — software, hardware, surveillance, networks and websites built for businesses.",
    role: "Website & Front-end instructor",
    type: "Website · Teaching",
    status: "Live · Ongoing",
    stack: ["Next.js", "Motion", "Front-end teaching"],
    contribution: [
      "Built the Code Systems web presence with interactive motion.",
      "Teaching front-end development at the Code Systems academy.",
    ],
    url: "https://www.codesystemssw.com/",
    urlLabel: "codesystemssw.com",
    image: "/previews/code-systems.jpg",
    video: "/previews/code-systems.mp4",
    tint: "#e0a64f",
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
