export const site = {
  name: "Anas Ahmed",
  fullName: "Anas Ahmed Hasan",
  role: "Frontend Developer",
  location: "Alexandria, Egypt",
  locationShort: "Alexandria, EG",
  coords: "31.20°N 29.91°E",
  timezone: "Africa/Cairo",
  timezoneLabel: "UTC+2 · Cairo",
  email: "anaasahmed150@gmail.com",
  github: "https://github.com/ansalking150",
  githubLabel: "github.com/ansalking150",
  linkedin: "https://www.linkedin.com/in/anas-ahmed-106a33362",
  linkedinLabel: "linkedin.com/in/anas-ahmed-106a33362",
  availability: "Freelance & part-time, remote",
  url: "https://ansalking150.github.io/portfolio-collection",
} as const;

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Prepends Next.js basePath to static /public asset URLs for GitHub Pages subpath hosting. */
export function asset(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${basePath}${clean}`;
}
