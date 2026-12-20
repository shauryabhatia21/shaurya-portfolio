"use client";

import * as React from "react";
import { Check, Copy, FileText, Menu, Palette, X } from "lucide-react";
import "@/src/shaders/threeui.css";
import { ANIMATED_TOP_DOCK_DEFAULTS } from "@/src/shaders/animated-top-dock/AnimatedTopDock";
import { createTopDockController } from "@/src/shaders/animated-top-dock/topDockController";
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
  onOpenResume?: () => void;
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [drawerActive, setDrawerActive] = React.useState<string>("about");
  const [copied, setCopied] = React.useState(false);

  const dockRef = React.useRef<HTMLElement>(null);
  const dockBtnRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const ctaBtnRef = React.useRef<HTMLButtonElement>(null);
  const activeIdRef = React.useRef<string>("about");
  const optionsRef = React.useRef(COMMAND_BAR_CONFIG);
  const manualNavUntilRef = React.useRef(0);

  const applyActiveNavDom = React.useCallback((nextId: string) => {
    if (activeIdRef.current === nextId) return;
    activeIdRef.current = nextId;
    for (const item of NAV_DOCK_ITEMS) {
      const btn = dockBtnRefs.current[item.id];
      if (btn) btn.setAttribute("aria-pressed", item.id === nextId ? "true" : "false");
    }
    if (ctaBtnRef.current) {
      ctaBtnRef.current.dataset.activeCta = nextId === "contact" ? "true" : "false";
    }
  }, []);

  React.useEffect(() => {
    const root = dockRef.current;
    if (!root) return undefined;
    // Skip cursor-proximity RAF loop on touch-only mobile/tablets (no hover cursor)
    if (
      window.matchMedia("(pointer: coarse)").matches &&
      !window.matchMedia("(any-pointer: fine)").matches
    ) {
      return undefined;
    }
    return createTopDockController(root, () => optionsRef.current);
  }, []);

  // Zero-rerender IntersectionObserver Scroll-Spy (updates aria-pressed via refs, zero React re-renders on scroll)
  React.useEffect(() => {
    const sectionOrder = [
      "hero",
      "about",
      "stack",
      "milestones",
      "credentials",
      "directory",
      "customers",
      "contact",
    ];
    const visibleMap = new Map<string, boolean>();
    let io: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (performance.now() < manualNavUntilRef.current) return;
          for (const entry of entries) {
            visibleMap.set(entry.target.id, entry.isIntersecting);
          }
          if (visibleMap.get("hero")) {
            applyActiveNavDom("about");
            return;
          }
          for (let i = sectionOrder.length - 1; i >= 1; i--) {
            if (visibleMap.get(sectionOrder[i])) {
              applyActiveNavDom(
                sectionOrder[i] === "customers" ? "directory" : sectionOrder[i],
              );
              return;
            }
          }
        },
        { rootMargin: "-26% 0px -60% 0px", threshold: 0 },
      );

      for (const id of sectionOrder) {
        const el = document.getElementById(id);
        if (el) io.observe(el);
      }
    }

    return () => {
      io?.disconnect();
    };
  }, [applyActiveNavDom]);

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
    const mapped = id === "hero" ? "about" : id;
    applyActiveNavDom(mapped);
    setDrawerActive(mapped);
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
      <div className="sticky top-0 z-40 transform-gpu border-b border-[#fff4d8]/25 bg-gradient-to-r from-[#ef5530] via-[#f25d39] to-[#e64b27] px-3 py-3 shadow-md sm:px-6">
        <div className="animated-top-dock-component atd-modern portfolio-command-bar mx-auto max-w-[1460px]">
          <header className="atd-modern__bar portfolio-command-bar__bar">
            {/* Wordmark left */}
            <a
              className="atd-modern__brand portfolio-command-bar__brand"
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("hero", "#hero");
              }}
            >
              <span className="atd-modern__mark portfolio-command-bar__mark bg-[#120403] ring-2 ring-[#ef5530]/90 shadow-sm">
                <img
                  src="/images/shaurya-avatar.jpg"
                  alt="Shaurya Bhatia"
                  width={30}
                  height={30}
                  className="h-full w-full rounded-full object-cover object-center"
                />
              </span>
              <span className="atd-modern__word portfolio-command-bar__word">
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
                    dockBtnRefs.current[item.id] = el;
                  }}
                  className="atd-modern__item portfolio-command-bar__item"
                  data-dock-item
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-pressed={item.id === "about"}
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
                  className="atd-modern__ghost portfolio-command-bar__ghost hidden sm:inline-flex items-center gap-1.5"
                  type="button"
                  onClick={onOpenResume}
                  data-track-managed="true"
                  data-track-label="Resume/CV"
                  data-track-event="resume_open"
                  aria-label="Open printable Resume / CV"
                >
                  <FileText className="h-3.5 w-3.5 text-[#ef5530]" />
                  <span>Resume</span>
                </button>
              ) : null}

              <button
                className="atd-modern__ghost portfolio-command-bar__ghost hidden sm:inline-flex items-center gap-1.5"
                type="button"
                onClick={handleCopyEmail}
                data-track-managed="true"
                data-track-label="Email Copy"
                data-track-event="email_copy"
                aria-label="Copy primary email"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#ef5530]" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#e5a97c]" />
                    <span className="hidden md:inline">Email</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  isCreamMode
                    ? "Switch to Burgundy AURELLO theme"
                    : "Switch to Cream AURELLO theme"
                }
                title="Swap Burgundy / Cream Palette"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#e5a97c] transition hover:bg-[#731e17] hover:text-[#fff4d8] cursor-pointer"
              >
                <Palette className="h-3.5 w-3.5" />
              </button>

              <button
                ref={ctaBtnRef}
                className="atd-modern__cta portfolio-command-bar__cta"
                type="button"
                data-active-cta="false"
                onClick={() => navigateTo("contact", "#contact")}
              >
                <span>Hire / Connect</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.2 8h9.1M8.6 4.3 12.4 8l-3.8 3.7" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerActive(activeIdRef.current);
                  setMobileOpen((v) => !v);
                }}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#731e17] text-[#fff4d8] md:hidden cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </header>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileOpen ? (
          <div
            className="mx-auto mt-2.5 max-w-[1460px] rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-3.5 text-[#fff4d8] shadow-2xl md:hidden"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NAV_DOCK_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id, item.href);
                  }}
                  className={cn(
                    "rounded-xl border border-[#fff4d8]/15 px-3 py-2 text-center font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em] transition",
                    drawerActive === item.id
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
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenResume();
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
          </div>
        ) : null}
      </div>
    </>
  );
}
