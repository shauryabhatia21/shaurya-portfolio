"use client";

import * as React from "react";
import { MotionConfig } from "motion/react";
import { Navbar } from "@/components/portfolio/navbar";
import { SmoothScrollAndGsap } from "@/components/portfolio/smooth-scroll-gsap";
import { HeroSection } from "@/components/portfolio/hero-section";
import { AboutAndStackSections } from "@/components/portfolio/about-and-stack";
import { EventsAndCredentialsSection } from "@/components/portfolio/events-certs-section";
import { ProjectsDirectoryAndSkills } from "@/components/portfolio/projects-section";
import { ContactFooterSection } from "@/components/portfolio/contact-footer";
import {
  ProjectDeepDiveModal,
  type InspectableProject,
} from "@/components/portfolio/project-modal";
import { ResumeModal } from "@/components/portfolio/resume-modal";

export function PortfolioShell() {
  const [isCreamMode, setIsCreamMode] = React.useState(false);
  const [inspected, setInspected] = React.useState<InspectableProject | null>(
    null,
  );
  const [resumeOpen, setResumeOpen] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("sb-aurello-theme");
      if (saved === "cream") {
        setIsCreamMode(true);
        document.documentElement.classList.add("theme-cream");
      } else {
        setIsCreamMode(false);
        document.documentElement.classList.remove("theme-cream");
      }
    } catch {
      document.documentElement.classList.remove("theme-cream");
    }
  }, []);

  const handleToggleTheme = () => {
    setIsCreamMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("theme-cream", next);
      try {
        window.localStorage.setItem(
          "sb-aurello-theme",
          next ? "cream" : "burgundy",
        );
      } catch {
        // Ignore restricted storage
      }
      return next;
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollAndGsap>
        <div
          data-gsap-scroll-progress
          aria-hidden="true"
          className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#ef5530] via-[#e5a97c] to-[#fff4d8]"
        />
        <div className="min-h-screen bg-[var(--band-hero-bg)] text-[var(--band-hero-fg)]">
          <Navbar
            isCreamMode={isCreamMode}
            onToggleTheme={handleToggleTheme}
            onOpenResume={() => setResumeOpen(true)}
          />
          <main>
            <HeroSection
              onInspect={setInspected}
              onOpenResume={() => setResumeOpen(true)}
            />
            <AboutAndStackSections onOpenResume={() => setResumeOpen(true)} />
            <EventsAndCredentialsSection />
            <ProjectsDirectoryAndSkills onInspect={setInspected} />
          </main>
          <ContactFooterSection onOpenResume={() => setResumeOpen(true)} />
          <ProjectDeepDiveModal
            item={inspected}
            onClose={() => setInspected(null)}
          />
          <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        </div>
      </SmoothScrollAndGsap>
    </MotionConfig>
  );
}
