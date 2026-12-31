"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, FileText, Menu, Palette, Sun, X } from "lucide-react";
import "@/src/shaders/threeui.css";
import { ANIMATED_TOP_DOCK_DEFAULTS } from "@/src/shaders/animated-top-dock/AnimatedTopDock";
import { createTopDockController } from "@/src/shaders/animated-top-dock/topDockController";
import {
  type ClickOrigin,
  getClickOrigin,
  usePrefersReducedMotion,
} from "@/lib/interaction-utils";
import { IDENTITY } from "@/lib/portfolio-data";
import { trackClick } from "@/lib/client-tracker";
import { cn } from "@/lib/utils";

type DockNavItem = {
  id: string;
  href: string;
  label: string;
  icon: React.ReactNode;
};

const NAV_DOCK_ITEMS: readonly DockNavItem[] = [
  {
    id: "about",
    href: "#about",
    label: "About",
    icon: (
      <>
        <circle cx="8" cy="5.2" r="2.6" />
        <path d="M3.2 13.6c.7-2.6 2.8-3.9 4.8-3.9s4.1 1.3 4.8 3.9" />
      </>
    ),
  },
  {
    id: "stack",
    href: "#stack",
    label: "Stack",
    icon: (
      <>
        <path d="M8 1.9 14.4 5.6 8 9.3 1.6 5.6z" />
        <path d="m2.6 8 5.4 3.1L13.4 8M2.6 10.7 8 13.8l5.4-3.1" />
      </>
    ),
  },
  {
    id: "milestones",
    href: "#milestones",
    label: "Impact",
    icon: (
      <>
        <path d="M8 2.1 9.8 5.8l4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" />
      </>
    ),
  },
  {
    id: "credentials",
    href: "#credentials",
    label: "Certs",
    icon: (
      <>
        <path d="M3.4 2.4h5.4l3.8 3.8v7.4H3.4z" />
        <path d="M8.8 2.4v3.8h3.8M5.9 9h4.2M5.9 11.2h3" />
      </>
    ),
  },
  {
    id: "directory",
    href: "#directory",
    label: "Projects",
    icon: (
      <>
        <path d="M8 1.9 14.1 5v6L8 14.1 1.9 11V5z" />
        <path d="M1.9 5 8 8.1 14.1 5M8 8.1v6" />
      </>
    ),
  },
  {
    id: "customers",
    href: "#customers",
    label: "Clients",
    icon: (
      <>
        <path d="M3.2 6.2h9.6l-.8 7H4z" />
        <path d="M5.6 6.2V4.6a2.4 2.4 0 0 1 4.8 0v1.6" />
      </>
    ),
  },
];

// Configured props matching ThreeUI AnimatedTopDock Command Bar ("modern") spec
const COMMAND_BAR_CONFIG = {
  ...ANIMATED_TOP_DOCK_DEFAULTS,
  variant: "modern" as const,
  proximity: 122,
  spring: 0.19,
  damping: 0.7,
  widthGrowth: 17,
  heightGrowth: 16,
  drop: 3.5,
  axis: "x" as const,
  distribute: false,
  lockTrack: true,
};

export function Navbar({
  isCreamMode,
  onToggleTheme,
  onOpenResume,
}: {
  isCreamMode: boolean;
  onToggleTheme: () => void;
  onOpenResume?: (origin?: ClickOrigin) => void;
}) {
  const [active, setActive] = React.useState<string>("about");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [squashDirection, setSquashDirection] = React.useState<
    "idle" | "right" | "left"
  >("idle");
  const [squashTick, setSquashTick] = React.useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const dockRef = React.useRef<HTMLElement>(null);
  const ctaRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const optionsRef = React.useRef(COMMAND_BAR_CONFIG);
  const activeIdRef = React.useRef<string>("about");
  const manualNavUntilRef = React.useRef(0);

  const applyActiveDom = React.useCallback((nextId: string) => {
    activeIdRef.current = nextId;
    for (const item of NAV_DOCK_ITEMS) {
      const btn = itemRefs.current[item.id];
      if (btn) btn.setAttribute("aria-pressed", String(item.id === nextId));
    }
    if (ctaRef.current) {
      ctaRef.current.dataset.activeCta = nextId === "contact" ? "true" : "false";
    }
  }, []);

  React.useEffect(() => {
    const root = dockRef.current;
    if (!root) return undefined;
    // Skip cursor proximity magnification loop on touch-only devices so taps never stick enlarged
    const hasFinePointer = window.matchMedia("(any-pointer: fine)").matches;
    if (!hasFinePointer) return undefined;
    return createTopDockController(root, () => optionsRef.current);
  }, []);

  // Zero-rerender Scroll-Spy via IntersectionObserver (updates active dock attributes directly)
  React.useEffect(() => {
    const sectionOrder = [
      "about",
      "stack",
      "milestones",
      "credentials",
      "directory",
      "customers",
      "contact",
    ];
    if (typeof IntersectionObserver === "undefined") return undefined;

    const visibleRatios = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        if (performance.now() < manualNavUntilRef.current) return;
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio + 0.01 : 0);
        }
        if (window.scrollY < 140) {
          applyActiveDom("about");
          return;
        }
        let bestId = activeIdRef.current;
        let bestScore = 0;
        for (const id of sectionOrder) {
          const score = visibleRatios.get(id) ?? 0;
          if (score > bestScore) {
            bestScore = score;
            bestId = id;
          }
        }
        if (bestId !== activeIdRef.current) {
          applyActiveDom(bestId);
        }
      },
      { rootMargin: "-26% 0px -54% 0px", threshold: [0, 0.15, 0.4] },
    );

    for (const id of sectionOrder) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [applyActiveDom]);

  React.useEffect(() => {
    if (!mobileOpen) return undefined;
    setActive(activeIdRef.current);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleCopyEmail = async () => {
    trackClick({
      eventName: "email_copy",
      targetLabel: "Email Copy",
      section: "Navbar",
    });
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${IDENTITY.email}`;
    }
  };

  const navigateTo = (id: string, href: string) => {
    manualNavUntilRef.current = performance.now() + 850;
    const navTarget = id === "hero" ? "about" : id;
    applyActiveDom(navTarget);
    setActive(navTarget);
    setMobileOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      window.dispatchEvent(new CustomEvent("sb-scroll-to", { detail: { href } }));
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView();
    } else {
      window.location.hash = href;
    }
  };

  return (
    <>
      {/* Sticky AURELLO coral strip housing ThreeUI AnimatedTopDock Command Bar ("modern") */}
      <div className="sticky top-0 z-40 border-b border-[#fff4d8]/25 bg-gradient-to-r from-[#ef5530] via-[#f25d39] to-[#e64b27] px-3 py-3 shadow-md sm:px-6">
        <div className="animated-top-dock-component atd-modern portfolio-command-bar mx-auto max-w-[1460px]">
          <header className="atd-modern__bar portfolio-command-bar__bar transition-shadow duration-300 hover:shadow-[0_24px_48px_-16px_rgba(239,85,48,0.28)]">
            {/* Wordmark left with live Scroll Progress Halo ring */}
            <a
              className="atd-modern__brand portfolio-command-bar__brand group"
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("hero", "#hero");
              }}
            >
              <span className="atd-modern__mark portfolio-command-bar__mark relative bg-[#120403] shadow-sm transition-transform duration-200 group-hover:scale-105">
                <svg
                  viewBox="0 0 38 38"
                  className="pointer-events-none absolute inset-0 h-full w-full -rotate-90 transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                >
                  <circle
                    cx="19"
                    cy="19"
                    r="17"
                    fill="none"
                    stroke="rgba(255,244,216,0.22)"
                    strokeWidth="2.5"
                  />
                  <circle
                    data-gsap-avatar-ring
                    cx="19"
                    cy="19"
                    r="17"
                    fill="none"
                    stroke="#ef5530"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
                <img
                  src="/images/shaurya-avatar.jpg"
                  alt="Shaurya Bhatia"
                  width={30}
                  height={30}
                  className="h-[calc(100%-5px)] w-[calc(100%-5px)] rounded-full object-cover object-center transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[8deg]"
                />
              </span>
              <span className="atd-modern__word portfolio-command-bar__word transition-transform duration-200 group-hover:translate-x-0.5">
                Shaurya
              </span>
            </a>

            {/* Proximity-spring dock centered on bar midline (ThreeUI topDockController) */}
            <nav
              ref={dockRef}
              className="atd-modern__dock portfolio-command-bar__dock flex"
              aria-label="Primary"
              data-dock-state="idle"
              data-dock-max="0.00"
            >
              {NAV_DOCK_ITEMS.map((item) => (
                <button
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[item.id] = el;
                  }}
                  className="atd-modern__item portfolio-command-bar__item"
                  data-dock-item
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-pressed={active === item.id}
                  onClick={() => navigateTo(item.id, item.href)}
                >
                  <span className="atd-modern__icon" aria-hidden="true">
                    <svg viewBox="0 0 16 16">{item.icon}</svg>
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Paired ghost actions + CTA on right */}
            <div className="atd-modern__actions">
              {onOpenResume ? (
                <button
                  className="atd-modern__ghost portfolio-command-bar__ghost group/btn hidden sm:inline-flex items-center gap-1.5"
                  type="button"
                  onClick={(e) => onOpenResume(getClickOrigin(e))}
                  data-track-managed="true"
                  data-track-label="Resume/CV"
                  data-track-event="resume_open"
                  aria-label="Open printable Resume / CV"
                >
                  <FileText className="h-3.5 w-3.5 text-[#ef5530] transition-transform duration-200 group-hover/btn:scale-110 group-hover/btn:-rotate-6" />
                  <span>Resume</span>
                </button>
              ) : null}

              <button
                className="atd-modern__ghost portfolio-command-bar__ghost animate-tap-ring group/btn hidden sm:inline-flex items-center gap-1.5"
                type="button"
                onClick={handleCopyEmail}
                data-track-managed="true"
                data-track-label="Email Copy"
                data-track-event="email_copy"
                aria-label="Copy primary email"
              >
                {copied ? (
                  <span className="animate-pop-check inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#ef5530]" />
                    <span>Copied!</span>
                  </span>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#e5a97c] transition-transform duration-200 group-hover/btn:scale-110 group-hover/btn:rotate-6" />
                    <span className="hidden md:inline">Email</span>
                  </>
                )}
              </button>

              {/* Cream / Burgundy Palette Switch with rubber Toggle Squash knob */}
              <button
                type="button"
                role="switch"
                aria-checked={!isCreamMode}
                onClick={() => {
                  const nextDark = isCreamMode;
                  setSquashDirection(nextDark ? "right" : "left");
                  setSquashTick((t) => t + 1);
                  onToggleTheme();
                }}
                aria-label={
                  isCreamMode
                    ? "Switch to Burgundy AURELLO theme"
                    : "Switch to Cream AURELLO theme"
                }
                title="Swap Burgundy / Cream Palette"
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border p-[2px] transition-colors duration-200 sm:h-6 sm:w-11 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef5530]",
                  isCreamMode
                    ? "border-[#fff4d8]/45 bg-[#fcecd3]/20 hover:border-[#ef5530]"
                    : "border-[#ef5530]/75 bg-[#731e17]/90 hover:border-[#fff4d8]/65",
                )}
              >
                <span
                  key={squashTick}
                  style={
                    squashDirection === "idle" || reducedMotion
                      ? {
                          transform: isCreamMode
                            ? "translate3d(0, 0, 0)"
                            : "translate3d(100%, 0, 0)",
                        }
                      : undefined
                  }
                  className={cn(
                    "inline-flex h-4 w-4 items-center justify-center rounded-full shadow-sm transition-colors duration-200 sm:h-5 sm:w-5",
                    isCreamMode
                      ? "bg-[#fff4d8] text-[#731e17]"
                      : "bg-[#ef5530] text-[#fff4d8]",
                    !reducedMotion && squashDirection === "right"
                      ? "toggle-knob-squash-right"
                      : !reducedMotion && squashDirection === "left"
                        ? "toggle-knob-squash-left"
                        : "",
                  )}
                >
                  {isCreamMode ? (
                    <Sun key="sun" className="animate-pop-check h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  ) : (
                    <Palette key="palette" className="animate-pop-check h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  )}
                </span>
              </button>

              <button
                ref={ctaRef}
                className="atd-modern__cta portfolio-command-bar__cta card-hover-sweep active:scale-95"
                type="button"
                data-active-cta={active === "contact" ? "true" : "false"}
                onClick={() => navigateTo("contact", "#contact")}
              >
                <span>Hire / Connect</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.2 8h9.1M8.6 4.3 12.4 8l-3.8 3.7" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#731e17] text-[#fff4d8] transition-all duration-150 hover:bg-[#ef5530] active:scale-90 md:hidden cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4 transition-transform duration-200 rotate-0" />
                ) : (
                  <Menu className="h-4 w-4 transition-transform duration-200" />
                )}
              </button>
            </div>
          </header>
        </div>

        {/* Origin-Aware Responsive Mobile Drawer expanding directly from top-right menu button */}
        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              key="mobile-nav-drawer"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.78, y: -10 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.82, y: -8 }
              }
              transition={
                reducedMotion
                  ? { duration: 0.12 }
                  : { type: "spring", stiffness: 420, damping: 28, mass: 0.75 }
              }
              style={{ transformOrigin: "top right" }}
              className="mx-auto mt-2.5 max-w-[1460px] rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-3.5 text-[#fff4d8] shadow-2xl will-change-transform md:hidden"
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {NAV_DOCK_ITEMS.map((item, idx) => (
                  <a
                    key={item.id}
                    href={item.href}
                    style={{ animationDelay: `${idx * 30}ms` }}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(item.id, item.href);
                    }}
                    className={cn(
                      "animate-ui-rise rounded-xl border border-[#fff4d8]/15 px-3 py-2 text-center font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em] transition active:scale-95",
                      active === item.id
                        ? "bg-[#fff4d8] font-bold text-[#120403]"
                        : "bg-[#731e17]/50 text-[#fff4d8] hover:bg-[#ef5530]",
                    )}
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo("contact", "#contact");
                  }}
                  className="rounded-xl bg-[#ef5530] px-3 py-2 text-center font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.06em] text-[#fff4d8]"
                >
                  Contact
                </a>
              </div>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {onOpenResume ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      const origin = getClickOrigin(e);
                      setMobileOpen(false);
                      onOpenResume(origin);
                    }}
                    data-track-managed="true"
                    data-track-label="Resume/CV"
                    data-track-event="resume_open"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#fff4d8] px-3 py-2 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.06em] text-[#160504]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#ef5530]" />
                    <span>Resume / CV</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-track-managed="true"
                  data-track-label="Email Copy"
                  data-track-event="email_copy"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#fff4d8]/20 bg-[#1e0705] px-3 py-2 font-mono text-xs text-[#fff4d8]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#ef5530]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#e5a97c]" />
                  )}
                  <span>{copied ? "Copied Email!" : IDENTITY.email}</span>
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </>
  );
}
