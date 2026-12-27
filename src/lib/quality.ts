export type Tier = "high" | "medium" | "low" | "none";

export type QualitySettings = {
  tier: Tier;
  dpr: [number, number];
  ribbonSegments: [number, number];
  ribbonCount: number;
  duneSegments: number;
  envResolution: number;
  transmissionScale: number;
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
    envResolution: 256,
    transmissionScale: 0.75,
    transmission: true,
    lens: true,
    antialias: true,
  },
  medium: {
    tier: "medium",
    dpr: [1, 1.4],
    ribbonSegments: [190, 14],
    ribbonCount: 9,
    duneSegments: 140,
    envResolution: 192,
    transmissionScale: 0.5,
    transmission: true,
    lens: true,
    antialias: true,
  },
  low: {
    tier: "low",
    dpr: [1, 1.5],
    ribbonSegments: [140, 10],
    ribbonCount: 8,
    duneSegments: 96,
    envResolution: 128,
    transmissionScale: 0.35,
    transmission: true,
    lens: true,
    antialias: true,
  },
};

/**
 * Client-only GPU tier detection.
 * Runs real-time Liquid Glass on both desktop and mobile hardware WebGL;
 * falls back to static poster only when WebGL is missing, software-rendered,
 * or Save-Data is enabled. `?tier=` overrides for testing.
 */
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
  const mem = nav.deviceMemory ?? 6;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.screen.width, window.screen.height) < 820;

  if (coarse && small) return "low";
  if (coarse) return "medium";
  if (cores >= 8 && mem >= 8) return "high";
  return "medium";
}
