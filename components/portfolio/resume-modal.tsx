"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Printer, X } from "lucide-react";
import {
  CERTIFICATIONS,
  EDUCATION,
  ENGINEERING_REPOS,
  FEATURED_PROJECTS,
  HACKATHONS_EVENTS,
  IDENTITY,
  SKILL_GROUPS,
} from "@/lib/portfolio-data";
import {
  type ClickOrigin,
  computeModalOriginOffset,
  usePrefersReducedMotion,
} from "@/lib/interaction-utils";
import { trackClick } from "@/lib/client-tracker";

export function ResumeModal({
  open,
  origin,
  onClose,
}: {
  open: boolean;
  origin?: ClickOrigin;
  onClose: () => void;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const offset = React.useMemo(() => computeModalOriginOffset(origin), [origin]);
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const handlePrint = () => {
    trackClick({
      eventName: "resume_print",
      targetLabel: "PDF Print",
      section: "ResumeModal",
    });
    // shortcut: prints live ATS resume directly from portfolio-data.ts; swap for static /resume.pdf link once supplied
    document.body.classList.add("printing-resume");
    window.print();
    window.setTimeout(() => {
      document.body.classList.remove("printing-resume");
    }, 500);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="resume-print-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#120403]/85 p-3 backdrop-blur-md sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 1, x: offset.x, y: offset.y, scale: 0.36 }
            }
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: offset.x * 0.55,
                    y: offset.y * 0.55,
                    scale: 0.5,
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0.12 }
                : {
                    type: "spring",
                    stiffness: 410,
                    damping: 30,
                    mass: 0.8,
                  }
            }
            onClick={(e) => e.stopPropagation()}
            data-track-section="ResumeModal"
            className="resume-dialog-shell flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-[#ef5530] bg-[#160504] text-[#fff4d8] shadow-2xl will-change-transform"
          >
            {/* Action Header (hidden when printing) */}
            <div className="print-hide flex flex-wrap items-center justify-between gap-3 border-b border-[#fff4d8]/15 bg-[#120403] px-5 py-3.5 sm:px-7">
              <div>
                <h2
                  id="resume-modal-title"
                  className="flex items-center gap-2 font-[family-name:var(--font-display)] text-base font-bold text-[#fff4d8] sm:text-lg"
                >
                  <span className="h-2 w-2 rounded-full bg-[#ef5530] animate-pulse motion-reduce:animate-none" />
                  <span>ATS Resume / Curriculum Vitae</span>
                </h2>
                <p className="font-[family-name:var(--font-sans)] text-xs text-[#e5a97c]">
                  Generated directly from verified projects, credentials &amp; coursework
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  data-track-managed="true"
                  data-track-label="PDF Print"
                  data-track-event="resume_print"
                  className="animate-tap-ring card-hover-sweep group/print inline-flex h-9 items-center gap-2 rounded-full bg-[#ef5530] px-4 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.06em] text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#ff6944] active:scale-95 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 transition-transform duration-200 group-hover/print:-translate-y-0.5 group-hover/print:scale-110" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] text-[#fff4d8] transition-all duration-200 hover:scale-105 hover:rotate-90 hover:bg-[#ef5530] active:scale-90 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Clean Printable ATS Sheet */}
            <div className="resume-sheet-scroll overscroll-contain overflow-y-auto bg-[#faf7f2] p-5 text-[#111111] transition-shadow duration-300 hover:shadow-inner sm:p-8">
              <article id="resume-print-sheet" className="mx-auto max-w-[780px] space-y-4 font-[family-name:var(--font-sans)]">
                <header className="border-b-2 border-[#160504] pb-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h1 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-[#111111]">
                      {IDENTITY.name}
                    </h1>
                    <span className="text-xs font-semibold text-[#731e17]">
                      {IDENTITY.location}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#333333]">
                    {IDENTITY.headline}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-[#111111]">
                    <a href={`mailto:${IDENTITY.email}`} className="underline">
                      {IDENTITY.email}
                    </a>
                    <a href={IDENTITY.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">
                      <span>{IDENTITY.githubHandle}</span>
                      <ExternalLink className="h-3 w-3 print-hide" />
                    </a>
                    <a href={IDENTITY.linkedin} target="_blank" rel="noopener noreferrer" className="underline">
                      LinkedIn Profile
                    </a>
                  </div>
                </header>

                {/* Education */}
                <section>
                  <h2 className="border-b border-[#cccccc] pb-0.5 text-xs font-bold uppercase tracking-wider text-[#731e17]">
                    Education
                  </h2>
                  <div className="mt-2 space-y-2">
                    {EDUCATION.map((edu) => (
                      <div key={edu.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold">{edu.institution} — {edu.degree}</span>
                          <span className="font-semibold text-[#444444]">{edu.period}</span>
                        </div>
                        <p className="text-[11px] text-[#444444]">
                          {edu.department} · {edu.location}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Technical Skills */}
                <section>
                  <h2 className="border-b border-[#cccccc] pb-0.5 text-xs font-bold uppercase tracking-wider text-[#731e17]">
                    Technical Skills
                  </h2>
                  <div className="mt-2 space-y-1 text-[11px]">
                    {SKILL_GROUPS.map((grp) => (
                      <p key={grp.id}>
                        <span className="font-bold">{grp.title}: </span>
                        <span>{grp.skills.join(", ")}</span>
                      </p>
                    ))}
                  </div>
                </section>

                {/* Selected Engineering Projects */}
                <section>
                  <h2 className="border-b border-[#cccccc] pb-0.5 text-xs font-bold uppercase tracking-wider text-[#731e17]">
                    Selected Engineering Projects
                  </h2>
                  <div className="mt-2 space-y-2.5">
                    {FEATURED_PROJECTS.map((proj) => (
                      <div key={proj.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold">{proj.title}</span>
                          <span className="text-[10px] font-semibold text-[#555555]">
                            {proj.stack.slice(0, 4).join(" · ")}
                          </span>
                        </div>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-[#222222]">
                          {proj.highlights.slice(0, 2).map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {ENGINEERING_REPOS.filter((r) => !r.isCompact).map((repo) => (
                      <div key={repo.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold">{repo.title}</span>
                          <span className="text-[10px] font-semibold text-[#555555]">
                            {repo.stack.slice(0, 4).join(" · ")}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#222222]">
                          {repo.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Hackathons & Verified Certifications */}
                <section className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h2 className="border-b border-[#cccccc] pb-0.5 text-xs font-bold uppercase tracking-wider text-[#731e17]">
                      Verified Certifications
                    </h2>
                    <ul className="mt-2 space-y-1 text-[11px] text-[#222222]">
                      {CERTIFICATIONS.map((c) => (
                        <li key={c.id}>
                          <span className="font-semibold">{c.title}</span> — {c.issuer} ({c.issued})
                          {c.credentialId ? ` [ID: ${c.credentialId}]` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h2 className="border-b border-[#cccccc] pb-0.5 text-xs font-bold uppercase tracking-wider text-[#731e17]">
                      Hackathons &amp; Events
                    </h2>
                    <ul className="mt-2 space-y-1 text-[11px] text-[#222222]">
                      {HACKATHONS_EVENTS.map((ev) => (
                        <li key={ev.id}>
                          <span className="font-semibold">{ev.title}</span> ({ev.date}) — {ev.roleOrTheme}
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              </article>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
