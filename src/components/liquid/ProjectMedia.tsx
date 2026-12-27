"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/projects";
import { asset } from "@/lib/site";

/**
 * Living project preview renderer.
 * - For projects with intro videos (PX Store, GlobalTex, Hegazy Tex, Code Systems):
 *   paints the crisp poster immediately, then cross-fades into the looping muted
 *   intro video whenever visible in the viewport (pauses off-screen to preserve 60fps).
 * - For non-video sites (Tareeq): animates a gentle continuous Ken Burns drift
 *   plus subtle pulsing accessibility radar pins over the Alexandria map so every
 *   site preview feels alive rather than static.
 * - Fully respects prefers-reduced-motion.
 */
export function ProjectMedia({
  project,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  className = "",
  compact = false,
}: {
  project: Project;
  sizes?: string;
  priority?: boolean;
  className?: string;
  compact?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Auto play/pause video smoothly based on viewport visibility
  useEffect(() => {
    const v = videoRef.current;
    const el = wrapRef.current;
    if (!v || !el || !project.video) return;

    if (reduced) {
      v.pause();
      return;
    }

    const playSafe = () => {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) playSafe();
        else v.pause();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    playSafe();

    return () => {
      io.disconnect();
      v.pause();
    };
  }, [project.video, reduced]);

  const hasVideo = Boolean(project.video) && !reduced;

  return (
    <div ref={wrapRef} className={`relative h-full w-full overflow-hidden bg-[#0c1118] ${className}`}>
      {/* Crisp poster / base preview (always rendered for instant paint & reduced-motion fallback) */}
      <Image
        src={asset(project.image)}
        alt={`${project.title} — live site`}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover object-top ${
          !project.video && !reduced ? "animate-[ken-burns_18s_ease-in-out_infinite]" : ""
        }`}
      />

      {/* Living accessibility radar beacons on Tareeq's Alexandria map */}
      {!project.video && !reduced && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <span
            className={`absolute top-[42%] left-[48%] ${compact ? "h-2 w-2" : "h-3.5 w-3.5"} rounded-full bg-[#2f80ed]/85 shadow-[0_0_12px_rgba(47,128,237,0.8)]`}
          >
            <span className="absolute -inset-2 animate-[ping_2.8s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-[#2f80ed]/55" />
          </span>
          <span
            className={`absolute top-[56%] left-[34%] ${compact ? "h-1.5 w-1.5" : "h-3 w-3"} rounded-full bg-[#27ae60]/85 shadow-[0_0_10px_rgba(39,174,96,0.75)]`}
          >
            <span
              className="absolute -inset-2 animate-[ping_3.4s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-[#27ae60]/50"
              style={{ animationDelay: "0.9s" }}
            />
          </span>
          {!compact && (
            <span className="absolute top-[34%] left-[63%] h-3 w-3 rounded-full bg-[#2f80ed]/80 shadow-[0_0_10px_rgba(47,128,237,0.75)]">
              <span
                className="absolute -inset-2 animate-[ping_3.1s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-[#2f80ed]/45"
                style={{ animationDelay: "1.6s" }}
              />
            </span>
          )}
          {/* Subtle animated sweep sheen */}
          <div className="absolute inset-0 animate-[sheen_9s_ease-in-out_infinite] bg-[linear-gradient(115deg,transparent_36%,rgba(255,255,255,0.26)_50%,transparent_64%)] bg-[length:240%_100%]" />
        </div>
      )}

      {/* Looping muted intro video */}
      {hasVideo && project.video && (
        <video
          ref={videoRef}
          src={asset(project.video)}
          poster={asset(project.image)}
          muted
          loop
          playsInline
          autoPlay
          preload={compact ? "metadata" : "auto"}
          onLoadedData={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
