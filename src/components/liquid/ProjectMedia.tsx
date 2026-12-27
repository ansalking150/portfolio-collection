import Image from "next/image";
import type { Project } from "@/lib/projects";
import { asset } from "@/lib/site";

/**
 * Vector SVG art-directed previews for projects without a public screenshot.
 * Uses pure viewBox coordinates so every thumbnail (68x44px) and hero (1040px)
 * scales proportionally with zero text clipping.
 */
function Art({ art }: { art: Project["art"] }) {
  switch (art) {
    case "monogram":
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <radialGradient id="gt-bg" cx="70%" cy="22%" r="90%">
              <stop offset="0%" stopColor="#162747" />
              <stop offset="60%" stopColor="#070c17" />
              <stop offset="100%" stopColor="#04070e" />
            </radialGradient>
            <linearGradient id="gt-gold" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#f7e4ad" />
              <stop offset="50%" stopColor="#c9a24a" />
              <stop offset="100%" stopColor="#7a5a1c" />
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="url(#gt-bg)" />
          <circle cx="200" cy="112" r="58" fill="none" stroke="url(#gt-gold)" strokeWidth="1.4" opacity="0.92" />
          <circle cx="200" cy="112" r="76" fill="none" stroke="#c9a24a" strokeWidth="0.6" opacity="0.35" />
          <path d="M230 88a38 38 0 1 0 6 38h-34" fill="none" stroke="url(#gt-gold)" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M110 194 C 165 178, 235 208, 290 190" stroke="#c9a24a" strokeWidth="1" fill="none" opacity="0.65" />
          <text x="200" y="226" textAnchor="middle" fill="#e9dcb8" fontSize="13" letterSpacing="9" fontFamily="Georgia, serif">
            GLOBALTEX
          </text>
        </svg>
      );
    case "uniform":
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="ht-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e2a3c" />
              <stop offset="100%" stopColor="#0c121c" />
            </linearGradient>
            <pattern id="ht-weave" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="14" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="2" />
              <line x1="0" y1="0" x2="14" y2="0" stroke="#ffffff" strokeOpacity="0.04" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="400" height="250" fill="url(#ht-bg)" />
          <rect width="400" height="250" fill="url(#ht-weave)" />
          <text x="32" y="96" fill="#ffffff" fontSize="48" fontWeight="800" letterSpacing="-2" fontFamily="system-ui, sans-serif">
            UNIFORMS
          </text>
          <text x="34" y="130" fill="#e2b65a" fontSize="18" fontWeight="700" letterSpacing="1" fontFamily="system-ui, sans-serif">
            HEGAZY TEX · زي موحد
          </text>
          <line x1="34" y1="156" x2="210" y2="156" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1" />
          <text x="34" y="216" fill="#ffffff" fillOpacity="0.6" fontSize="10" letterSpacing="3.5" fontFamily="monospace">
            CATALOGUE · AR / EN
          </text>
          <rect x="268" y="180" width="22" height="36" rx="4" fill="#2f4a6d" stroke="#ffffff" strokeOpacity="0.22" />
          <rect x="296" y="180" width="22" height="36" rx="4" fill="#c9b48f" stroke="#ffffff" strokeOpacity="0.22" />
          <rect x="324" y="180" width="22" height="36" rx="4" fill="#e7e2d6" stroke="#ffffff" strokeOpacity="0.22" />
          <rect x="352" y="180" width="22" height="36" rx="4" fill="#3d4a3a" stroke="#ffffff" strokeOpacity="0.22" />
        </svg>
      );
    case "classroom":
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="cs-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fdf8ef" />
              <stop offset="100%" stopColor="#ede0c9" />
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="url(#cs-bg)" />
          <text x="64" y="156" fill="#2f6fd6" fontSize="92" fontWeight="700" fontFamily="monospace">
            {"{"}
          </text>
          <rect x="122" y="64" width="156" height="122" rx="16" fill="#ffffff" />
          <rect x="142" y="88" width="58" height="8" rx="4" fill="#e0a64f" />
          <rect x="142" y="108" width="116" height="6" rx="3" fill="#0e1116" fillOpacity="0.14" />
          <rect x="142" y="122" width="96" height="6" rx="3" fill="#0e1116" fillOpacity="0.12" />
          <rect x="142" y="136" width="76" height="6" rx="3" fill="#0e1116" fillOpacity="0.1" />
          <rect x="142" y="154" width="66" height="20" rx="6" fill="#2f6fd6" />
          <text x="175" y="168" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="600" fontFamily="monospace">
            &lt;learn /&gt;
          </text>
          <text x="292" y="156" fill="#e0a64f" fontSize="92" fontWeight="700" fontFamily="monospace">
            {"}"}
          </text>
        </svg>
      );
    case "dashboard":
      return (
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect width="400" height="250" fill="#0f1218" />
          {/* Sidebar */}
          <rect x="18" y="18" width="78" height="214" rx="10" fill="#ffffff" fillOpacity="0.05" />
          <rect x="30" y="34" width="42" height="8" rx="4" fill="#ffffff" fillOpacity="0.22" />
          <rect x="30" y="56" width="54" height="7" rx="3.5" fill="#8fb8e8" fillOpacity="0.7" />
          <rect x="30" y="74" width="46" height="7" rx="3.5" fill="#ffffff" fillOpacity="0.14" />
          <rect x="30" y="92" width="50" height="7" rx="3.5" fill="#ffffff" fillOpacity="0.14" />
          <rect x="30" y="110" width="38" height="7" rx="3.5" fill="#ffffff" fillOpacity="0.14" />
          {/* Top KPI tiles */}
          <rect x="110" y="18" width="84" height="58" rx="10" fill="#ffffff" fillOpacity="0.06" />
          <text x="122" y="38" fill="#ffffff" fillOpacity="0.55" fontSize="8.5" letterSpacing="1.4" fontFamily="monospace">COURSES</text>
          <rect x="122" y="52" width="46" height="8" rx="4" fill="#ffffff" fillOpacity="0.34" />

          <rect x="204" y="18" width="84" height="58" rx="10" fill="#ffffff" fillOpacity="0.06" />
          <text x="216" y="38" fill="#ffffff" fillOpacity="0.55" fontSize="8.5" letterSpacing="1.4" fontFamily="monospace">ATTEND.</text>
          <rect x="216" y="52" width="52" height="8" rx="4" fill="#34c759" fillOpacity="0.55" />

          <rect x="298" y="18" width="84" height="58" rx="10" fill="#ffffff" fillOpacity="0.06" />
          <text x="310" y="38" fill="#ffffff" fillOpacity="0.55" fontSize="8.5" letterSpacing="1.4" fontFamily="monospace">FIELDS</text>
          <rect x="310" y="52" width="40" height="8" rx="4" fill="#8fb8e8" fillOpacity="0.55" />

          {/* Table card */}
          <rect x="110" y="88" width="272" height="144" rx="10" fill="#ffffff" fillOpacity="0.05" />
          {[0, 1, 2, 3, 4].map((row) => (
            <g key={row} transform={`translate(124, ${106 + row * 24})`}>
              <rect width="74" height="6" rx="3" fill="#ffffff" fillOpacity="0.24" />
              <rect x="92" width="52" height="6" rx="3" fill="#ffffff" fillOpacity="0.12" />
              <rect x="210" width="34" height="6" rx="3" fill={row % 2 ? "#34c759" : "#8fb8e8"} fillOpacity="0.55" />
              <line x1="0" y1="15" x2="244" y2="15" stroke="#ffffff" strokeOpacity="0.06" />
            </g>
          ))}
        </svg>
      );
    case "map":
      return <div className="absolute inset-0 bg-[#e8ebee]" />;
    case "store":
    default:
      return <div className="absolute inset-0 bg-[#06202b]" />;
  }
}

export function ProjectMedia({
  project,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  className = "",
}: {
  project: Project;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {project.image ? (
        <Image
          src={asset(project.image)}
          alt={`${project.title} — live site`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top"
        />
      ) : (
        <Art art={project.art} />
      )}
    </div>
  );
}
