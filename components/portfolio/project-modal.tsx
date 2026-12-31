"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Cpu,
  ExternalLink,
  Layers,
  ShieldCheck,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LiquidHeartButton } from "@/components/ui/liquid-heart-button";
import { GitHubIcon, ProjectLivePreview } from "@/components/portfolio/brand-icons";
import {
  type ClickOrigin,
  computeModalOriginOffset,
  usePrefersReducedMotion,
} from "@/lib/interaction-utils";
import type { EngineeringRepo, FeaturedProject } from "@/lib/portfolio-data";

export type InspectableProject =
  | { kind: "featured"; data: FeaturedProject }
  | { kind: "repo"; data: EngineeringRepo };

export function ProjectDeepDiveModal({
  item,
  origin,
  onClose,
}: {
  item: InspectableProject | null;
  origin?: ClickOrigin;
  onClose: () => void;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const offset = React.useMemo(() => computeModalOriginOffset(origin), [origin]);
  React.useEffect(() => {
    if (!item) return;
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
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deep-dive-title"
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
            className="relative overscroll-contain max-h-[90svh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border-2 border-[#ef5530]/60 bg-[#120403] p-6 text-[#fff4d8] shadow-2xl will-change-transform sm:rounded-3xl sm:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-10 left-10 h-[2px] bg-gradient-to-r from-transparent via-[#ef5530] to-transparent animate-pulse motion-reduce:animate-none"
            />
            <div className="flex items-start justify-between gap-4 border-b border-[#fff4d8]/15 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="coral">{item.data.category}</Badge>
                  {item.kind === "featured" ? (
                    <Badge variant="cream">{item.data.badge}</Badge>
                  ) : (
                    <Badge variant="peach">Repository Deep-Dive</Badge>
                  )}
                </div>
                <h3
                  id="deep-dive-title"
                  className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  {item.data.title}
                </h3>
                {item.kind === "featured" ? (
                  <p className="mt-1 text-sm text-[#e5a97c]">
                    {item.data.subtitle}
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close deep-dive dialog"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] text-[#fff4d8] transition-all duration-200 hover:scale-105 hover:rotate-90 hover:bg-[#ef5530] active:scale-90 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              {item.kind === "featured" ? (
                <div className="animate-ui-rise" style={{ animationDelay: "30ms" }}>
                  <ProjectLivePreview
                    id={item.data.id}
                    title={item.data.title}
                    heightClass="h-44 sm:h-56"
                  />
                </div>
              ) : null}

              <div
                className="animate-ui-rise rounded-2xl border border-[#fff4d8]/15 bg-[#731e17]/40 p-4 transition-colors duration-200 hover:border-[#ef5530]/50 sm:p-5"
                style={{ animationDelay: "65ms" }}
              >
                <div className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#ef5530]">
                  <Cpu className="h-4 w-4" />
                  <span>Engineering Role</span>
                </div>
                <p className="mt-2 text-sm font-medium sm:text-base">
                  {item.data.deepDive.role}
                </p>
              </div>

              <div className="animate-ui-rise" style={{ animationDelay: "100ms" }}>
                <div className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#e5a97c]">
                  <Layers className="h-4 w-4" />
                  <span>System Architecture</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#fcecd3]/90 sm:text-base">
                  {item.data.deepDive.architecture}
                </p>
              </div>

              <div
                className="animate-ui-rise grid gap-4 sm:grid-cols-2"
                style={{ animationDelay: "135ms" }}
              >
                <div className="rounded-2xl border border-[#fff4d8]/15 bg-[#1e0806] p-4">
                  <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#e5a97c]">
                    Technical Highlights
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-[#fcecd3]/90">
                    {item.data.deepDive.engineeringMetrics.map((metric) => (
                      <li key={metric} className="group/met flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ef5530] transition-transform duration-200 group-hover/met:scale-110" />
                        <span>{metric}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="group/ver rounded-2xl border border-[#fff4d8]/15 bg-[#1e0806] p-4 transition-colors duration-200 hover:border-[#ef5530]/45">
                  <div className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#fff4d8]">
                    <ShieldCheck className="h-4 w-4 text-[#ef5530] transition-transform duration-200 group-hover/ver:scale-110 group-hover/ver:rotate-6" />
                    <span>Testing &amp; Verification</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#fcecd3]/90">
                    {item.data.deepDive.verification}
                  </p>
                </div>
              </div>

              <div className="animate-ui-rise" style={{ animationDelay: "170ms" }}>
                <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#e5a97c]">
                  Stack &amp; APIs
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {item.data.stack.map((tech, idx) => (
                    <Badge
                      key={tech}
                      variant="default"
                      style={{ animationDelay: `${180 + Math.min(idx, 8) * 25}ms` }}
                      className="animate-ui-rise transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#ef5530]/70"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#fff4d8]/15 pt-5">
              <div className="flex flex-wrap gap-3">
                {item.kind === "featured" ? (
                  <a
                    href={item.data.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/btn inline-flex h-10 items-center gap-2 rounded-full bg-[#fff4d8] px-5 text-xs font-bold uppercase tracking-wider text-[#160504] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#ef5530] hover:text-[#fff4d8] active:scale-95"
                  >
                    <span>
                      {item.data.repoUrl ||
                      (item.kind === "featured" &&
                        (item.data.isFlagship || item.data.isTopProject))
                        ? "Open Live App"
                        : "Visit Website"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                  </a>
                ) : null}

                {item.kind === "repo" || item.data.repoUrl ? (
                  <a
                    href={item.data.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/btn inline-flex h-10 items-center gap-2 rounded-full border border-[#fff4d8]/25 bg-[#731e17] px-5 text-xs font-medium uppercase tracking-wider text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#ef5530] active:scale-95"
                  >
                    <GitHubIcon className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:scale-110 group-hover/btn:-rotate-6" />
                    <span>View Repository</span>
                  </a>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <LiquidHeartButton
                  projectId={item.data.id}
                  title={item.data.title}
                  section="Projects"
                  showLabel
                  className="h-9 px-3 text-[11px]"
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-4 py-2 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#e5a97c] hover:text-[#fff4d8] cursor-pointer"
                >
                  Close [Esc]
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
