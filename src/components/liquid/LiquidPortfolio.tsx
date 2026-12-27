"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import type { Project } from "@/lib/projects";
import { pulse } from "@/lib/sceneState";
import { LiquidStage } from "./LiquidStage";
import { MotionBridge } from "./MotionBridge";
import { LiquidCursor } from "./LiquidCursor";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { WorkSection } from "./WorkSection";
import { AboutSection } from "./AboutSection";
import { StackSection } from "./StackSection";
import { ContactSection } from "./ContactSection";
import { ProjectDrawer } from "./ProjectDrawer";

export default function LiquidPortfolio() {
  const [activeSection, setActiveSection] = useState("hero");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [inspectMode, setInspectMode] = useState(false);

  const toggleInspect = useCallback(() => {
    setInspectMode((prev) => {
      pulse(0.9);
      return !prev;
    });
  }, []);

  useEffect(() => {
    if (!inspectMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectMode]);

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#dce6f2] text-ink">
      {/* Isolated WebGL / fallback background layer */}
      <LiquidStage inspectMode={inspectMode} />

      {/* Scroll, pointer, and reveal controller */}
      <MotionBridge onSectionChange={setActiveSection} />

      {/* Subtle glass refraction cursor halo (desktop only) */}
      <LiquidCursor />

      {/* Top navigation */}
      <Navbar
        activeSection={activeSection}
        inspectMode={inspectMode}
        onToggleInspect={toggleInspect}
      />

      {/* Inspect mode hint pill */}
      {inspectMode && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-none fixed bottom-8 left-1/2 z-40 -translate-x-1/2"
        >
          <p className="glass-strong rounded-full px-5 py-2.5 font-mono text-[11px] tracking-[0.2em] text-ink uppercase">
            Move cursor to refract glass · Scroll to orbit · Esc to return
          </p>
        </motion.div>
      )}

      {/* HTML Content Layer (kept completely decoupled from WebGL canvas) */}
      <motion.main
        id="liquid-main"
        animate={{
          opacity: inspectMode ? 0 : 1,
          y: inspectMode ? 20 : 0,
        }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ pointerEvents: inspectMode ? "none" : "auto" }}
        className="relative z-10"
      >
        <HeroSection
          onOpenProject={setSelectedProject}
          onToggleInspect={toggleInspect}
        />
        <WorkSection onOpenProject={setSelectedProject} />
        <AboutSection />
        <StackSection />
        <ContactSection />
      </motion.main>

      {/* Smooth liquid-glass project case study overlay */}
      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelect={setSelectedProject}
      />
    </div>
  );
}
