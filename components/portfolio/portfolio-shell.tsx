"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/portfolio/navbar";
import { SmoothScrollAndGsap } from "@/components/portfolio/smooth-scroll-gsap";
import { HeroSection } from "@/components/portfolio/hero-section";
import { AboutAndStackSections } from "@/components/portfolio/about-and-stack";
import { EventsAndCredentialsSection } from "@/components/portfolio/events-certs-section";
import {
  CustomerWebsitesSection,
  ProjectsDirectoryAndSkills,
} from "@/components/portfolio/projects-section";
import { ContactFooterSection } from "@/components/portfolio/contact-footer";
import type { InspectableProject } from "@/components/portfolio/project-modal";
import { LaptopExperienceNotice } from "@/components/portfolio/laptop-experience-notice";
import type { ClickOrigin } from "@/lib/interaction-utils";
import { trackClick } from "@/lib/client-tracker";

const ProjectDeepDiveModal = dynamic(
  () =>
    import("@/components/portfolio/project-modal").then(
      (m) => m.ProjectDeepDiveModal,
    ),
  { ssr: false },
);

const ResumeModal = dynamic(
  () =>
    import("@/components/portfolio/resume-modal").then((m) => m.ResumeModal),
  { ssr: false },
);

const INSPECT_LABEL_MAP: Record<string, string> = {
  attendx: "AttendX",
  velora: "VELORA",
  "lifeos-ai": "LifeOS AI",
  "loanemi-pro": "LoanEMI Pro",
  "braj-poshak": "Braj Poshak",
  thelittlemade: "thelittlemadee",
};

export function PortfolioShell() {
  const [isCreamMode, setIsCreamMode] = React.useState(true);
  const [inspected, setInspected] = React.useState<{
    item: InspectableProject;
    origin?: ClickOrigin;
  } | null>(null);
  const [projectModalLoaded, setProjectModalLoaded] = React.useState(false);
  const [resumeState, setResumeState] = React.useState<{
    open: boolean;
    origin?: ClickOrigin;
  }>({ open: false });
  const [resumeModalLoaded, setResumeModalLoaded] = React.useState(false);

  React.useEffect(() => {
    if (inspected) setProjectModalLoaded(true);
  }, [inspected]);

  React.useEffect(() => {
    if (resumeState.open) setResumeModalLoaded(true);
  }, [resumeState.open]);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("sb-aurello-theme-v2");
      if (saved === "burgundy") {
        setIsCreamMode(false);
        document.documentElement.classList.remove("theme-cream");
      } else {
        setIsCreamMode(true);
        document.documentElement.classList.add("theme-cream");
      }
    } catch {
      document.documentElement.classList.add("theme-cream");
    }
  }, []);

  const handleToggleTheme = () => {
    setIsCreamMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("theme-cream", next);
      try {
        window.localStorage.setItem(
          "sb-aurello-theme-v2",
          next ? "cream" : "burgundy",
        );
      } catch {
        // Ignore restricted storage
      }
      return next;
    });
  };

  const handleInspect = (
    item: InspectableProject,
    section = "Projects",
    origin?: ClickOrigin,
  ) => {
    setInspected({ item, origin });
    const label =
      item.kind === "featured"
        ? (INSPECT_LABEL_MAP[item.data.id] ?? item.data.shortTitle)
        : item.data.title;
    const targetUrl =
      item.kind === "featured" ? item.data.liveUrl : item.data.repoUrl;
    trackClick({
      eventName: "project_inspect",
      targetLabel: label,
      targetUrl,
      section,
      metadata: { kind: item.kind, id: item.data.id },
    });
  };

  const handleOpenResume = (section: string, origin?: ClickOrigin) => {
    setResumeState({ open: true, origin });
    trackClick({
      eventName: "resume_open",
      targetLabel: "Resume/CV",
      section,
    });
  };

  return (
    <SmoothScrollAndGsap>
      <div
        data-gsap-scroll-progress
        aria-hidden="true"
        className="progress-bar-glow pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#ef5530] via-[#e5a97c] to-[#fff4d8]"
      />
      <div className="min-h-screen bg-[var(--band-hero-bg)] text-[var(--band-hero-fg)]">
        <Navbar
          isCreamMode={isCreamMode}
          onToggleTheme={handleToggleTheme}
          onOpenResume={(origin) => handleOpenResume("Navbar", origin)}
        />
        <main>
          <HeroSection
            onInspect={(item, origin) => handleInspect(item, "Hero", origin)}
            onOpenResume={(origin) => handleOpenResume("Hero", origin)}
          />
          <AboutAndStackSections
            onOpenResume={(origin) => handleOpenResume("About", origin)}
          />
          <EventsAndCredentialsSection />
          <ProjectsDirectoryAndSkills
            onInspect={(item, origin) =>
              handleInspect(item, "Projects", origin)
            }
          />
          <CustomerWebsitesSection
            onInspect={(item, origin) =>
              handleInspect(item, "Customers Websites", origin)
            }
          />
        </main>
        <ContactFooterSection
          onOpenResume={(origin) => handleOpenResume("Contact", origin)}
        />
        {projectModalLoaded || inspected ? (
          <ProjectDeepDiveModal
            item={inspected?.item ?? null}
            origin={inspected?.origin}
            onClose={() => setInspected(null)}
          />
        ) : null}
        {resumeModalLoaded || resumeState.open ? (
          <ResumeModal
            open={resumeState.open}
            origin={resumeState.origin}
            onClose={() =>
              setResumeState((prev) => ({ ...prev, open: false }))
            }
          />
        ) : null}
        <LaptopExperienceNotice />
      </div>
    </SmoothScrollAndGsap>
  );
}
