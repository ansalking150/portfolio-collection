export type Tier = "high" | "medium" | "low" | "none";

export type QualitySettings = {
  tier: Tier;
  dpr: [number, number];
  ribbonSegments: [number, number];
  ribbonCount: number;
  duneSegments: number;
  transmission: boolean;
  lens: boolean;
  antialias: boolean;
};

export const QUALITY: Record<Exclude<Tier, "none">, QualitySettings> = {
  high: {
    tier: "high",
    dpr: [1, 1.75],
    ribbonSegments: [280, 20],
    ribbonCount: 10,
    duneSegments: 220,
    transmission: true,
    lens: true,
    antialias: true,
  },
  medium: {
    tier: "medium",
    dpr: [1, 1.35],
    ribbonSegments: [190, 14],
    ribbonCount: 10,
    duneSegments: 150,
    transmission: true,
    lens: true,
    antialias: true,
  },
  low: {
    tier: "low",
    dpr: [1, 1.25],
    ribbonSegments: [120, 8],
    ribbonCount: 7,
    duneSegments: 90,
    transmission: false,
    lens: false,
    antialias: false,
  },
};

/** Client-only. Conservative tiering; `?tier=` overrides for testing. */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "none";
  const forced = new URLSearchParams(window.location.search).get("tier");
  if (forced === "high" || forced === "medium" || forced === "low" || forced === "none") return forced;

  let renderer = "";
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return "none";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "").toLowerCase();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "none";
  }
  if (/swiftshader|llvmpipe|software/.test(renderer)) return "none";

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "none";
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory ?? 8;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.screen.width, window.screen.height) < 820;

  if (coarse && small) return cores <= 4 || mem <= 2 ? "none" : "low";
  if (coarse) return "medium";
  if (cores >= 8 && mem >= 8) return "high";
  return "medium";
}
