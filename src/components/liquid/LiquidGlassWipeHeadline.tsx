"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { pulse } from "@/lib/sceneState";

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uProgress;
uniform float uIntro;
uniform float uTime;
uniform vec2 uAspect;

varying vec2 vUv;

// Compact 2D simplex noise for organic liquid-glass wave curvature & surface ripples
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// Signed horizontal distance from a travelling organic liquid-glass wave crest
float waveSignedDist(vec2 uv, float prog, float t, float seed, float startX, float endX) {
  float center = mix(startX, endX, prog);
  float slant = (uv.y - 0.5) * 0.09;
  float flow1 = snoise(vec2(uv.y * 2.4 + seed, prog * 2.8 + t * 0.22)) * 0.032;
  float flow2 = snoise(vec2(uv.y * 5.4 - seed, -prog * 4.2 + t * 0.38)) * 0.011;
  return uv.x - (center + slant + flow1 + flow2);
}

// Convex optical heightfield of a moving translucent liquid-glass sheet
float singleGlassHeight(vec2 uv, float prog, float t, float presence, float seed, float startX, float endX) {
  if (presence <= 0.0001) return 0.0;
  float xRel = waveSignedDist(uv, prog, t, seed, startX, endX);
  float halfW = 0.145;
  float u = xRel / halfW;
  if (abs(u) >= 1.0) return 0.0;

  // Smooth C2 convex optical lens arch
  float arch = 0.5 + 0.5 * cos(u * 3.14159265);
  arch = pow(max(arch, 0.0001), 1.15);

  // Subtle internal flowing liquid-surface ripple inside the glass sheet
  float ripple = snoise(vec2(u * 2.4 + prog * 3.2 + seed, uv.y * 4.0 - t * 0.35)) * 0.16
               + snoise(vec2(u * 5.0 - prog * 2.0, uv.y * 7.5 + t * 0.5)) * 0.06;

  // Organic tapered top/bottom bounds so the glass wave floats freely without rectangular clipping
  float edgeNoise = snoise(vec2(uv.x * 3.2 + seed, t * 0.25)) * 0.03;
  float yFade = smoothstep(0.02 + edgeNoise, 0.18 + edgeNoise, uv.y)
              * smoothstep(0.98 - edgeNoise, 0.82 - edgeNoise, uv.y);
  float xFade = smoothstep(0.0, 0.04, uv.x) * smoothstep(1.0, 0.96, uv.x);

  return max(0.0, arch * (1.0 + ripple)) * yFade * xFade * presence;
}

// Combined heightfield from both Opening Wipe (uIntro) and Scroll Wipe (uProgress)
float combinedGlassHeight(vec2 uv, float introP, float scrollP, float t, float introPres, float scrollPres) {
  // Opening wave sweeps right across ANAS AHMED (-0.18 -> 0.82) with no wasted empty-air travel
  float hIntro = singleGlassHeight(uv, introP, t, introPres, 0.0, -0.18, 0.82);
  // Scroll wave sweeps across the full width (-0.22 -> 1.22) for FRONT-END DEVELOPER
  float hScroll = singleGlassHeight(uv, scrollP, t, scrollPres, 3.7, -0.22, 1.22);
  return max(hIntro, hScroll);
}

// Evaluates crisp native typography color & alpha at a given UV, reveal state, and opening mask
void sampleHeadline(vec2 uv, float revealB, float revealIntro, out vec3 col, out float alpha) {
  vec4 sa = texture2D(uTexA, clamp(uv, 0.0, 1.0));
  vec4 sb = texture2D(uTexB, clamp(uv, 0.0, 1.0));

  float inkA = sa.r;
  float bodyA = sa.g;
  float topA = sa.b;

  float inkB = sb.r;
  float bodyB = sb.g;
  float topB = sb.b;

  vec3 inkColor = vec3(0.055, 0.067, 0.086);
  vec3 bottomGlassFill = vec3(0.90, 0.95, 1.0);

  // State A: ANAS (solid obsidian ink) / AHMED (crisp outer outline + delicate glass interior)
  float alphaA = mix(max(inkA, bodyA * 0.14), inkA, topA);
  vec3 colA = mix(mix(bottomGlassFill, inkColor, inkA), inkColor, topA);

  // State B: FRONT-END (solid obsidian ink) / DEVELOPER (crisp outer outline + delicate glass interior)
  float alphaB = mix(max(inkB, bodyB * 0.14), inkB, topB);
  vec3 colB = mix(mix(bottomGlassFill, inkColor, inkB), inkColor, topB);

  vec3 premul = mix(colA * alphaA, colB * alphaB, revealB);
  alpha = mix(alphaA, alphaB, revealB) * revealIntro;
  col = alpha > 0.001 ? (premul * revealIntro) / alpha : inkColor;
}

void main() {
  // 1) Opening liquid-glass wave (uIntro: 0 -> 1) sweeps left -> right revealing ANAS AHMED
  float introPresence = smoothstep(0.0, 0.06, uIntro) * smoothstep(1.0, 0.92, uIntro);
  float xIntro = waveSignedDist(vUv, uIntro, uTime, 0.0, -0.18, 0.82);
  float revealIntro = uIntro >= 0.999 ? 1.0 : smoothstep(-0.022, 0.022, -xIntro);

  // 2) Scroll liquid-glass wave (uProgress: 0 -> 1) sweeps left -> right revealing FRONT-END DEVELOPER
  float scrollPresence = smoothstep(0.0, 0.06, uProgress) * smoothstep(1.0, 0.94, uProgress);
  float xScroll = waveSignedDist(vUv, uProgress, uTime, 3.7, -0.22, 1.22);
  float revealB = smoothstep(-0.022, 0.022, -xScroll);

  float H = combinedGlassHeight(vUv, uIntro, uProgress, uTime, introPresence, scrollPresence);

  // Finite-difference 3D surface normal from the active liquid-glass heightfield
  vec2 eps = vec2(0.0035, 0.0035 * uAspect.x / max(uAspect.y, 1.0));
  float hL = combinedGlassHeight(vUv - vec2(eps.x, 0.0), uIntro, uProgress, uTime, introPresence, scrollPresence);
  float hR = combinedGlassHeight(vUv + vec2(eps.x, 0.0), uIntro, uProgress, uTime, introPresence, scrollPresence);
  float hD = combinedGlassHeight(vUv - vec2(0.0, eps.y), uIntro, uProgress, uTime, introPresence, scrollPresence);
  float hU = combinedGlassHeight(vUv + vec2(0.0, eps.y), uIntro, uProgress, uTime, introPresence, scrollPresence);

  vec2 grad = vec2((hL - hR) / (2.0 * eps.x), (hD - hU) / (2.0 * eps.y));
  vec3 N = normalize(vec3(grad.x * 0.14, grad.y * 0.10, 1.0));

  // Optical refraction vector (strictly 0 outside the moving glass sheet)
  vec2 refractVec = N.xy * (0.042 * smoothstep(0.0, 0.25, H));

  // Subtle physical chromatic dispersion (R, G, B bend at slightly separated indices)
  vec2 uvR = vUv + refractVec * 1.16;
  vec2 uvG = vUv + refractVec * 1.00;
  vec2 uvB = vUv + refractVec * 0.84;

  vec3 cR, cG, cB;
  float aR, aG, aB;
  sampleHeadline(uvR, revealB, revealIntro, cR, aR);
  sampleHeadline(uvG, revealB, revealIntro, cG, aG);
  sampleHeadline(uvB, revealB, revealIntro, cB, aB);

  float dispWeight = smoothstep(0.02, 0.45, H);
  vec3 textCol = vec3(
    mix(cG.r, cR.r, dispWeight),
    cG.g,
    mix(cG.b, cB.b, dispWeight)
  );
  float textAlpha = mix(aG, (aR + aG + aB) / 3.0, dispWeight * 0.65);

  // Subtle prismatic fringe right along refracted dark glyph silhouettes inside the glass
  float chromSplit = clamp((aR - aB) * 1.35, -1.0, 1.0) * dispWeight;
  textCol.r += max(chromSplit, 0.0) * 0.22;
  textCol.b += max(-chromSplit, 0.0) * 0.28;
  textCol.g += abs(chromSplit) * 0.06;

  // Optical lighting on the moving molten translucent glass sheet
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 Lsun = normalize(vec3(0.55, 0.62, 0.78));
  vec3 Lsky = normalize(vec3(-0.62, 0.42, 0.65));
  vec3 Hsun = normalize(Lsun + V);
  vec3 Hsky = normalize(Lsky + V);

  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(max(1.0 - ndotv, 0.0001), 2.3) * smoothstep(0.001, 0.06, 1.0 - ndotv);
  float specSun = pow(max(dot(N, Hsun), 0.0001), 52.0);
  float specSky = pow(max(dot(N, Hsky), 0.0001), 18.0);

  float meniscus = smoothstep(0.02, 0.22, H) * (1.0 - smoothstep(0.28, 0.85, H));

  vec3 skyReflect = mix(vec3(0.68, 0.83, 0.98), vec3(0.99, 0.99, 1.0), clamp(N.y * 0.5 + 0.55, 0.0, 1.0));
  vec3 glassCol = skyReflect;
  glassCol += vec3(1.0, 0.98, 0.95) * (specSun * 1.15 + fresnel * 0.55);
  glassCol += vec3(0.70, 0.86, 1.0) * (specSky * 0.38 + meniscus * 0.24);

  float glassAlpha = clamp(
    H * 0.13 + meniscus * 0.22 + fresnel * 0.48 * smoothstep(0.0, 0.12, H) + specSun * 0.55 * smoothstep(0.05, 0.35, H),
    0.0,
    0.72
  );

  // Composite translucent glass reflection over the refracted crisp typography
  float outAlpha = glassAlpha + textAlpha * (1.0 - glassAlpha);
  vec3 outPremul = glassCol * glassAlpha + textCol * textAlpha * (1.0 - glassAlpha);

  gl_FragColor = vec4(outPremul, outAlpha);
}
`;

type TextState = {
  line1: string;
  line2: string;
  scaleBoost: number;
};

const STATE_A: TextState = { line1: "ANAS", line2: "AHMED", scaleBoost: 1.14 };
const STATE_B: TextState = { line1: "FRONT-END", line2: "DEVELOPER", scaleBoost: 1.0 };

/**
 * Renders a razor-sharp 2-line uppercase display headline into an RGBA DataTexture:
 * R = crisp ink / outer-only outline alpha
 * G = solid interior alpha (for subtle frosted glass tint inside outlined Line 2)
 * B = top-line indicator (255 on top line, 0 on bottom line)
 * A = 255
 */
function buildCrispTextTexture(
  state: TextState,
  cssWidth: number,
  cssHeight: number,
  padX: number,
  padY: number,
  baseFontPx: number,
  dpr: number,
) {
  const W = Math.max(64, Math.round((cssWidth + padX * 2) * dpr));
  const H = Math.max(64, Math.round((cssHeight + padY * 2) * dpr));

  const inkCanvas = document.createElement("canvas");
  const outlineCanvas = document.createElement("canvas");
  const bodyCanvas = document.createElement("canvas");
  inkCanvas.width = outlineCanvas.width = bodyCanvas.width = W;
  inkCanvas.height = outlineCanvas.height = bodyCanvas.height = H;

  const inkCtx = inkCanvas.getContext("2d")!;
  const outlineCtx = outlineCanvas.getContext("2d")!;
  const bodyCtx = bodyCanvas.getContext("2d")!;

  const fontPx = Math.round(baseFontPx * state.scaleBoost * dpr);
  const family = `"Bricolage Grotesque Variable", ui-sans-serif, system-ui, sans-serif`;
  const x = Math.round(padX * dpr);
  const innerH = cssHeight * dpr;
  const y1 = Math.round(padY * dpr + innerH * 0.26);
  const y2 = Math.round(padY * dpr + innerH * 0.74);

  const setupFont = (ctx: CanvasRenderingContext2D, line: string, weight: number) => {
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    if ("letterSpacing" in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "-0.04em";
    }
    ctx.font = `${weight} ${fontPx}px ${family}`;
    const maxAllowed = cssWidth * 0.98 * dpr;
    const measured = ctx.measureText(line).width;
    let fittedPx = fontPx;
    if (measured > maxAllowed && measured > 0) {
      fittedPx = Math.floor(fontPx * (maxAllowed / measured));
      ctx.font = `${weight} ${fittedPx}px ${family}`;
    }
    return fittedPx;
  };

  // Line 1: bold solid architectural ink
  setupFont(inkCtx, state.line1, 800);
  inkCtx.fillStyle = "#ffffff";
  inkCtx.fillText(state.line1, x, y1);

  // Line 2: pure outer-only architectural outline (erases internal variable-font stroke overlaps)
  const fitted2 = setupFont(outlineCtx, state.line2, 700);
  outlineCtx.strokeStyle = "#ffffff";
  outlineCtx.lineWidth = Math.max(2.6, fitted2 * 0.042);
  outlineCtx.lineJoin = "round";
  outlineCtx.strokeText(state.line2, x, y2);
  outlineCtx.globalCompositeOperation = "destination-out";
  outlineCtx.fillStyle = "#ffffff";
  outlineCtx.fillText(state.line2, x, y2);
  outlineCtx.globalCompositeOperation = "source-over";
  inkCtx.drawImage(outlineCanvas, 0, 0);

  // Body canvas: Line 2 interior fill (for subtle translucent glass tint)
  setupFont(bodyCtx, state.line2, 700);
  bodyCtx.fillStyle = "#ffffff";
  bodyCtx.fillText(state.line2, x, y2);

  const inkData = inkCtx.getImageData(0, 0, W, H).data;
  const bodyData = bodyCtx.getImageData(0, 0, W, H).data;
  const splitRow = Math.round(H * 0.5);

  const packed = new Uint8Array(W * H * 4);
  for (let row = 0; row < H; row++) {
    const isTop = row < splitRow ? 255 : 0;
    for (let col = 0; col < W; col++) {
      const i = (row * W + col) * 4;
      packed[i] = inkData[i + 3];
      packed[i + 1] = bodyData[i + 3];
      packed[i + 2] = isTop;
      packed[i + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(packed, W, H, THREE.RGBAFormat);
  tex.flipY = true;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return { tex, width: W, height: H };
}

/**
 * Liquid Glass Wipe Transition for the Hero headline.
 * - Opening: a translucent liquid-glass wave sweeps horizontally across the headline
 *   to reveal razor-sharp "ANAS AHMED" underneath it.
 * - Scroll (GSAP ScrollTrigger): the same physical liquid-glass wave travels horizontally
 *   across "ANAS AHMED" to reveal razor-sharp "FRONT-END DEVELOPER", seamlessly reversing
 *   when scrolling back up.
 * - Zero layout shift, demand-driven WebGL loop, and clean clip-path fallback for
 *   reduced-motion / non-WebGL devices.
 */
export function LiquidGlassWipeHeadline() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [mode, setMode] = useState<"webgl" | "fallback">("webgl");
  const [webglReady, setWebglReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [fallbackProg, setFallbackProg] = useState(0);
  const [fallbackIntro, setFallbackIntro] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) {
        setMode("fallback");
        setFallbackIntro(1);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Calibrated so the full scroll wipe finishes cleanly with breathing room below the navbar
  const scrollEnd = () => `+=${Math.max(125, Math.min(168, Math.round(window.innerHeight * 0.18)))}`;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap) return;

    // Fallback mode (reduced motion OR non-WebGL devices)
    if (mode === "fallback" || reduced || !canvas) {
      const state = { intro: reduced ? 1 : 0 };
      const ctx = gsap.context(() => {
        if (!reduced) {
          gsap.to(state, {
            intro: 1,
            duration: 1.35,
            delay: 0.12,
            ease: "power2.inOut",
            onUpdate: () => setFallbackIntro(state.intro),
          });
        }
        const heroEl = document.getElementById("hero");
        if (!heroEl) return;
        ScrollTrigger.create({
          trigger: heroEl,
          start: "top top",
          end: scrollEnd,
          scrub: reduced ? false : 0.3,
          onUpdate: (self) => setFallbackProg(self.progress),
        });
      });
      return () => ctx.revert();
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
      });
      renderer.setClearColor(0x000000, 0);
    } catch {
      setMode("fallback");
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const emptyTex = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat);
    emptyTex.needsUpdate = true;

    const uniforms = {
      uTexA: { value: emptyTex as THREE.Texture },
      uTexB: { value: emptyTex as THREE.Texture },
      uProgress: { value: 0 },
      uIntro: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: new THREE.Vector2(660, 196) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      premultipliedAlpha: true,
    });

    const geo = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geo, material);
    scene.add(mesh);

    const anim = {
      intro: 0,
      introElapsed: 0,
      introStarted: false,
      introDelay: 0.18,
      introDuration: 1.45,
      targetProg: 0,
      currentProg: 0,
      inView: true,
      dirty: true,
    };

    let texA: THREE.Texture | null = null;
    let texB: THREE.Texture | null = null;
    let disposed = false;

    const PAD_X = 28;
    const PAD_Y = 22;

    const rebuildTextures = () => {
      if (disposed || !renderer || !wrap) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const baseFontPx = Math.max(36, Math.min(92, rect.width * 0.148));

      const builtA = buildCrispTextTexture(STATE_A, rect.width, rect.height, PAD_X, PAD_Y, baseFontPx, dpr);
      const builtB = buildCrispTextTexture(STATE_B, rect.width, rect.height, PAD_X, PAD_Y, baseFontPx, dpr);

      texA?.dispose();
      texB?.dispose();
      texA = builtA.tex;
      texB = builtB.tex;

      uniforms.uTexA.value = texA;
      uniforms.uTexB.value = texB;
      uniforms.uAspect.value.set(builtA.width, builtA.height);

      renderer.setPixelRatio(1);
      renderer.setSize(builtA.width, builtA.height, false);

      anim.dirty = true;
      setWebglReady(true);
    };

    // Build immediately for instant first frame, then refresh once Bricolage Grotesque finishes loading
    rebuildTextures();
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          rebuildTextures();
          anim.introStarted = true;
        }
      });
    } else {
      anim.introStarted = true;
    }

    const ro = new ResizeObserver(() => {
      if (!disposed) rebuildTextures();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        anim.inView = entry.isIntersecting;
        if (anim.inView) anim.dirty = true;
      },
      { rootMargin: "100px 0px" },
    );
    io.observe(wrap);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setMode("fallback");
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);

    // GSAP ScrollTrigger: bidirectional Liquid Glass Wipe ("ANAS AHMED" <-> "FRONT-END DEVELOPER")
    let lastProg = 0;
    let introPulseFired = false;
    const gsapCtx = gsap.context(() => {
      const heroEl = document.getElementById("hero");

      if (window.scrollY > 12) {
        // Page loaded mid-scroll: skip opening wave and sync directly to scroll position
        anim.intro = 1;
        anim.introElapsed = anim.introDelay + anim.introDuration;
      }

      if (heroEl) {
        const st = ScrollTrigger.create({
          trigger: heroEl,
          start: "top top",
          end: scrollEnd,
          scrub: 0.3,
          onUpdate: (self) => {
            const delta = Math.abs(self.progress - lastProg);
            lastProg = self.progress;
            anim.targetProg = self.progress;
            anim.dirty = true;
            if (delta > 0.015 && self.progress > 0.04 && self.progress < 0.96) {
              pulse(Math.min(0.14, delta * 1.2));
            }
          },
        });
        anim.targetProg = st.progress;
        anim.currentProg = st.progress;
      }
    });

    // Demand-driven render loop (0% idle GPU when resting at 0% or 100%)
    // Clamped dt guarantees the opening liquid-glass wave never skips during initial shader compile
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (disposed || !renderer || !anim.inView) return;

      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;

      // Advance opening liquid-glass wipe smoothly using clamped dt
      if (anim.introStarted && anim.intro < 1) {
        const speedBoost = anim.targetProg > 0.02 ? 2.8 : 1.0;
        anim.introElapsed += dt * speedBoost;
        const raw = THREE.MathUtils.clamp((anim.introElapsed - anim.introDelay) / anim.introDuration, 0, 1);
        if (raw > 0 && !introPulseFired) {
          introPulseFired = true;
          pulse(0.32);
        }
        anim.intro = easeInOutCubic(raw);
        if (raw >= 1) anim.intro = 1;
        anim.dirty = true;
      }

      const diff = Math.abs(anim.targetProg - anim.currentProg);
      anim.currentProg = THREE.MathUtils.damp(anim.currentProg, anim.targetProg, 11.0, dt);
      if (diff < 0.0005) anim.currentProg = anim.targetProg;

      const introActive = anim.intro < 0.999;
      const scrollWaveActive = anim.currentProg > 0.002 && anim.currentProg < 0.998;
      const isAnimating = introActive || diff >= 0.0005 || scrollWaveActive;

      if (!isAnimating && !anim.dirty) return;

      elapsed += dt;
      uniforms.uTime.value = elapsed;
      uniforms.uIntro.value = anim.intro;
      uniforms.uProgress.value = anim.currentProg;

      renderer.render(scene, camera);
      anim.dirty = false;
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      gsapCtx.revert();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      texA?.dispose();
      texB?.dispose();
      emptyTex.dispose();
      geo.dispose();
      material.dispose();
      renderer?.dispose();
    };
  }, [mode, reduced]);

  // Fallback clip-path percentages
  const introPct = Math.round(fallbackIntro * 100);
  const wipePct = Math.round(fallbackProg * 100);
  const activeBarPct = fallbackIntro < 0.98 ? introPct : wipePct;
  const showFallbackBar =
    !reduced && ((fallbackIntro > 0.02 && fallbackIntro < 0.98) || (fallbackProg > 0.02 && fallbackProg < 0.98));

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none"
      style={{
        height: "clamp(108px, 14.5vw, 196px)",
      }}
    >
      {/* Semantic headline for SEO & screen readers */}
      <h1 className="sr-only">Anas Ahmed — Front-End Developer</h1>

      {/* WebGL Liquid-Glass Wipe Canvas */}
      {mode === "webgl" && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute block"
          style={{
            left: -28,
            top: -22,
            width: "calc(100% + 56px)",
            height: "calc(100% + 44px)",
            opacity: webglReady ? 1 : 0,
          }}
        />
      )}

      {/* Clean horizontal clip-path fallback for reduced-motion or non-WebGL devices */}
      {mode === "fallback" && (
        <div
          aria-hidden
          className="relative h-full w-full overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - introPct}% 0 0)` }}
        >
          {/* Initial: ANAS AHMED */}
          <div
            className="font-display absolute inset-0 flex flex-col justify-center leading-[0.9] tracking-[-0.04em]"
            style={{ clipPath: `inset(0 0 0 ${wipePct}%)` }}
          >
            <span className="block text-[clamp(40px,7.2vw,104px)] font-extrabold text-ink">ANAS</span>
            <span className="text-outline block text-[clamp(40px,7.2vw,104px)] font-bold">AHMED</span>
          </div>

          {/* Scrolled: FRONT-END DEVELOPER */}
          <div
            className="font-display absolute inset-0 flex flex-col justify-center leading-[0.9] tracking-[-0.04em]"
            style={{ clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}
          >
            <span className="block text-[clamp(34px,5.9vw,86px)] font-extrabold text-ink">FRONT-END</span>
            <span className="text-outline block text-[clamp(34px,5.9vw,86px)] font-bold">DEVELOPER</span>
          </div>

          {/* Subtle translucent glass seam bar for non-WebGL fallback */}
          {showFallbackBar && (
            <div
              className="pointer-events-none absolute inset-y-2 w-12 -translate-x-1/2 rounded-full border border-white/75 bg-white/25 backdrop-blur-sm"
              style={{ left: `${activeBarPct}%` }}
            />
          )}
        </div>
      )}
    </div>
  );
}
