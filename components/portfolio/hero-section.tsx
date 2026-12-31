"use client";

import * as React from "react";
import { isScrollBusy } from "@/lib/scroll-activity";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Layers,
  MapPin,
  MoveHorizontal,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  ProjectCardArt,
} from "@/components/portfolio/brand-icons";
import { HeroTechBackdrop } from "@/components/portfolio/tech-backdrop";
import { Magnetic } from "@/components/ui/magnetic";
import { ShaderActionButton } from "@/components/ui/shader-action-button";
import type { InspectableProject } from "@/components/portfolio/project-modal";
import {
  type ClickOrigin,
  getClickOrigin,
  handleSpotlightLeave,
  handleSpotlightMove,
} from "@/lib/interaction-utils";
import {
  CUSTOMER_WEBSITES,
  ENGINEERING_REPOS,
  FEATURED_PROJECTS,
  HERO_STATS,
  IDENTITY,
} from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

interface ArcCardItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  scope: string;
  metric: string;
  isFlagship?: boolean;
  isTopProject?: boolean;
  liveUrl?: string;
  repoUrl: string;
  inspectable: InspectableProject;
}

const ARC_PROJECT_ITEMS: ArcCardItem[] = [
  ...FEATURED_PROJECTS.map((p) => ({
    id: p.id,
    title: p.shortTitle,
    subtitle: p.category,
    badge: p.badge,
    scope: p.locationOrScope,
    metric: p.cardMetric,
    isFlagship: p.isFlagship,
    isTopProject: p.isTopProject,
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl ?? p.liveUrl,
    inspectable: { kind: "featured" as const, data: p },
  })),
  ...CUSTOMER_WEBSITES.filter((c) => c.id === "thelittlemade").map((c) => ({
    id: c.id,
    title: c.shortTitle,
    subtitle: "Customer Website",
    badge: c.badge,
    scope: c.locationOrScope,
    metric: c.cardMetric,
    liveUrl: c.liveUrl,
    repoUrl: c.repoUrl ?? c.liveUrl,
    inspectable: { kind: "featured" as const, data: c },
  })),
  ...ENGINEERING_REPOS.slice(0, 3).map((r) => ({
    id: r.id,
    title: r.title,
    subtitle: r.category,
    badge: r.stack[0] ?? "CS Suite",
    scope: r.stack.slice(0, 3).join(" · "),
    metric: r.deepDive.engineeringMetrics[0] ?? "Open Source",
    repoUrl: r.repoUrl,
    inspectable: { kind: "repo" as const, data: r },
  })),
];

function AnimatedStatNumber({ target }: { target: string }) {
  const numeric = Number.parseInt(target, 10);
  const spanRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const el = spanRef.current;
    if (!el || Number.isNaN(numeric) || numeric <= 1) return;
    let raf = 0;
    const start = performance.now();
    const duration = 620;
    const startVal = Math.max(1, Math.floor(numeric * 0.4));
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(startVal + eased * (numeric - startVal)));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        el.classList.add("animate-pop-check");
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [numeric]);

  return (
    <span ref={spanRef} className="inline-block tabular-nums">
      {Number.isNaN(numeric) ? target : numeric}
    </span>
  );
}

export function HeroSection({
  onInspect,
  onOpenResume,
}: {
  onInspect: (item: InspectableProject, origin?: ClickOrigin) => void;
  onOpenResume?: (origin?: ClickOrigin) => void;
}) {
  const total = ARC_PROJECT_ITEMS.length;
  const heroSectionRef = React.useRef<HTMLElement>(null);
  const heroInViewRef = React.useRef(true);
  const [heroInView, setHeroInView] = React.useState(true);

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(true);
  const [isPaused, setIsPaused] = React.useState(false);

  const posRef = React.useRef(0);
  const targetPosRef = React.useRef(0);
  const activeIndexRef = React.useRef(0);
  const rafRef = React.useRef(0);
  const wakeSpringRef = React.useRef<() => void>(() => {});
  const isDraggingRef = React.useRef(false);
  const gestureAxisRef = React.useRef<"pending" | "x" | "y" | null>(null);
  const dragPointerTypeRef = React.useRef<string>("mouse");
  const dragStartClientX = React.useRef(0);
  const dragStartClientY = React.useRef(0);
  const dragStartPos = React.useRef(0);
  const lastMoveClientX = React.useRef(0);
  const lastMoveTime = React.useRef(0);
  const velocityRef = React.useRef(0);
  const smoothedTiltVelRef = React.useRef(0);
  const didDragRef = React.useRef(false);
  const stepXRef = React.useRef(260);
  const isMobileVpRef = React.useRef(false);

  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const stageInnerRef = React.useRef<HTMLDivElement>(null);
  const rangeRef = React.useRef<HTMLInputElement>(null);
  const sliderDraggingRef = React.useRef(false);

  const applyCarouselDom = React.useCallback(
    (pos: number, vel: number) => {
      const mobile = isMobileVpRef.current;
      const stepX = stepXRef.current;
      const maxAbs = mobile ? 2.3 : 2.45;
      // Exponential-smoothed drag/fling angular tilt: fast swings tilt markedly, slow drags lean subtly
      const instantTilt = isDraggingRef.current
        ? velocityRef.current * 14
        : vel * 48;
      smoothedTiltVelRef.current +=
        (instantTilt - smoothedTiltVelRef.current) * 0.24;
      const clampedVelRot = Math.max(
        -9.5,
        Math.min(9.5, smoothedTiltVelRef.current),
      );
      const clampedVelPitch = Math.max(-3.5, Math.min(3.5, clampedVelRot * 0.35));

      for (let idx = 0; idx < total; idx++) {
        const el = cardRefs.current[idx];
        if (!el) continue;

        let offset = (((idx - pos) % total) + total) % total;
        if (offset > total / 2) offset -= total;

        const absOffset = Math.abs(offset);
        const isVisible = absOffset <= maxAbs;
        const isCenter = absOffset < 0.45;

        const rotateY =
          (mobile ? offset * 18 : offset * 24) +
          (isVisible ? -clampedVelRot * 0.7 : 0);
        const translateX = offset * stepX;
        const translateZ = mobile ? 120 - absOffset * 195 : 90 - absOffset * 175;
        const translateY = absOffset * (mobile ? 8 : 12);
        const opacity = !isVisible ? 0 : Math.max(0.25, 1 - absOffset * 0.22);
        const scale = Math.max(0.72, 1 - absOffset * 0.11);
        const rotateZ = isVisible ? clampedVelRot * (1 - absOffset * 0.2) : 0;
        const rotateX = isVisible ? clampedVelPitch : 0;

        el.style.transform = `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.visibility = isVisible ? "visible" : "hidden";
        el.style.zIndex = String(Math.round(30 - absOffset * 5));
        el.style.pointerEvents = isVisible ? "auto" : "none";
        el.dataset.center = isCenter ? "1" : "0";
      }

      if (rangeRef.current && !sliderDraggingRef.current) {
        rangeRef.current.value = String(((pos % total) + total) % total);
      }

      const nextActive = ((Math.round(pos) % total) + total) % total;
      if (nextActive !== activeIndexRef.current) {
        activeIndexRef.current = nextActive;
        setActiveIndex(nextActive);
      }
    },
    [total],
  );

  React.useEffect(() => {
    const syncStep = () => {
      const w = window.innerWidth;
      isMobileVpRef.current = w < 640;
      stepXRef.current = w < 640 ? 114 : w < 1024 ? 226 : 260;
      applyCarouselDom(posRef.current, 0);
    };
    syncStep();
    window.addEventListener("resize", syncStep);
    return () => window.removeEventListener("resize", syncStep);
  }, [applyCarouselDom]);

  // Demand-driven zero-rerender spring RAF loop: runs only while settling, pauses cleanly at rest
  React.useEffect(() => {
    const tick = () => {
      if (!heroInViewRef.current && !isDraggingRef.current) {
        rafRef.current = 0;
        return;
      }
      if (isScrollBusy(80) && !isDraggingRef.current) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const diff = targetPosRef.current - posRef.current;
      if (
        Math.abs(diff) > 0.0005 ||
        Math.abs(smoothedTiltVelRef.current) > 0.02
      ) {
        const factor = isDraggingRef.current ? 0.42 : 0.14;
        const delta = diff * factor;
        posRef.current += delta;
        applyCarouselDom(posRef.current, delta);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        smoothedTiltVelRef.current = 0;
        posRef.current = targetPosRef.current;
        applyCarouselDom(posRef.current, 0);
      }
    };

    const wake = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    wakeSpringRef.current = wake;
    applyCarouselDom(posRef.current, 0);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [applyCarouselDom]);

  // Pause auto-orbit while scrolled away so background renders never contend with page scrolling
  React.useEffect(() => {
    const node = heroSectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const inView = Boolean(entry?.isIntersecting);
        heroInViewRef.current = inView;
        setHeroInView(inView);
        if (inView) wakeSpringRef.current();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Auto-orbit when idle, visible, and not dragging/hovered
  React.useEffect(() => {
    if (!autoRotate || !heroInView || isPaused || isDragging) return;
    const timer = window.setInterval(() => {
      if (isScrollBusy(160)) return;
      targetPosRef.current = Math.round(targetPosRef.current) + 1;
      wakeSpringRef.current();
    }, 2900);
    return () => window.clearInterval(timer);
  }, [autoRotate, heroInView, isPaused, isDragging]);

  // Axis-locked pointer drag listeners: vertical phone swipe scrolls page without flicking carousel
  React.useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartClientX.current;
      const dy = e.clientY - dragStartClientY.current;

      if (gestureAxisRef.current === "pending") {
        if (Math.hypot(dx, dy) < 8) return;
        if (
          dragPointerTypeRef.current !== "mouse" &&
          Math.abs(dy) > Math.abs(dx) * 1.1
        ) {
          // Vertical scroll gesture on phone: yield back to browser scroll cleanly
          isDraggingRef.current = false;
          gestureAxisRef.current = "y";
          velocityRef.current = 0;
          setIsDragging(false);
          return;
        }
        gestureAxisRef.current = "x";
        didDragRef.current = true;
      }

      if (gestureAxisRef.current !== "x") return;
      const now = performance.now();
      const dt = Math.max(1, now - lastMoveTime.current);
      const stepDx = e.clientX - lastMoveClientX.current;
      velocityRef.current = -stepDx / stepXRef.current / (dt / 16.67);
      lastMoveClientX.current = e.clientX;
      lastMoveTime.current = now;

      targetPosRef.current = dragStartPos.current - dx / stepXRef.current;
      wakeSpringRef.current();
    };

    const finishDrag = (cancelled: boolean) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      const wasHorizontal = gestureAxisRef.current === "x";
      gestureAxisRef.current = null;
      setIsDragging(false);

      if (wasHorizontal && !cancelled) {
        const momentum = Math.max(-2.0, Math.min(2.0, velocityRef.current * 3.2));
        targetPosRef.current = Math.round(targetPosRef.current + momentum);
      } else {
        targetPosRef.current = Math.round(targetPosRef.current);
      }
      velocityRef.current = 0;
      wakeSpringRef.current();
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    };

    const onWindowPointerUp = () => finishDrag(false);
    const onWindowPointerCancel = () => finishDrag(true);

    window.addEventListener("pointermove", onWindowPointerMove);
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerCancel);
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerCancel);
    };
  }, []);

  const stepBy = (delta: number) => {
    targetPosRef.current = Math.round(targetPosRef.current) + delta;
    wakeSpringRef.current();
  };

  const selectIndex = (index: number) => {
    const curMod = ((Math.round(targetPosRef.current) % total) + total) % total;
    let diff = index - curMod;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    targetPosRef.current = Math.round(targetPosRef.current) + diff;
    wakeSpringRef.current();
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDraggingRef.current = true;
    setIsDragging(true);
    didDragRef.current = false;
    gestureAxisRef.current = "pending";
    dragPointerTypeRef.current = e.pointerType;
    dragStartClientX.current = e.clientX;
    dragStartClientY.current = e.clientY;
    dragStartPos.current = targetPosRef.current;
    lastMoveClientX.current = e.clientX;
    lastMoveTime.current = performance.now();
    velocityRef.current = 0;
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !stageInnerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    stageInnerRef.current.style.transform = `perspective(1200px) rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 11).toFixed(2)}deg)`;
  };

  const handleStagePointerLeave = () => {
    setIsPaused(false);
    if (stageInnerRef.current) {
      stageInnerRef.current.style.transform = "";
    }
  };

  // Trackpad horizontal scroll (deltaX) or Shift+Wheel slides the 3D carousel smoothly
  const wheelSnapTimeout = React.useRef<number | null>(null);
  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const useHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!useHorizontal) return;
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetPosRef.current += delta / 260;
    wakeSpringRef.current();
    if (wheelSnapTimeout.current) window.clearTimeout(wheelSnapTimeout.current);
    wheelSnapTimeout.current = window.setTimeout(() => {
      targetPosRef.current = Math.round(targetPosRef.current);
      wakeSpringRef.current();
    }, 180);
  };

  // Wheel directly on the slider track always slides cards left/right
  const handleTrackWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 2) return;
    e.preventDefault();
    targetPosRef.current += delta > 0 ? 1 : -1;
    wakeSpringRef.current();
  };

  return (
    <section
      ref={heroSectionRef}
      id="hero"
      className="tech-surface relative overflow-hidden bg-[var(--band-hero-bg)] text-[var(--band-hero-fg)] pt-4 pb-10 sm:pt-5 sm:pb-11 lg:pt-7 lg:pb-14"
    >
      <HeroTechBackdrop />
      {/* Pure CSS radial-gradient ambient glows (zero expensive runtime blur filter rasterization) */}
      <div
        className="animate-orb-float pointer-events-none absolute -top-24 left-1/4 z-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(239,85,48,0.28)_0%,transparent_68%)]"
        aria-hidden="true"
      />
      <div
        style={{ animationDelay: "1.5s" }}
        className="animate-orb-float pointer-events-none absolute right-0 bottom-10 z-0 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(229,169,124,0.22)_0%,transparent_68%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1640px] px-3 sm:px-5 lg:px-10">
        {/* Top Row: Side-by-side Desktop Proportion Lockup across Phone, Tablet & Laptop */}
        <div className="grid grid-cols-12 items-start gap-2.5 sm:gap-5 lg:gap-6">
          <div className="col-span-7 sm:col-span-8">
            <div
              data-gsap-hero-pop
              className="flex flex-wrap items-center gap-1.5 sm:gap-2"
            >
              <span className="badge-glint inline-flex items-center gap-1 rounded-full bg-[#ef5530] px-2 py-1 font-[family-name:var(--font-display)] text-[9px] font-semibold uppercase leading-none tracking-[0.05em] text-[#fff4d8] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[10.5px] sm:tracking-[0.06em] lg:px-3.5 lg:text-xs">
                <span className="animate-sparkle-twinkle inline-flex">
                  <Sparkles className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3 lg:h-3.5 lg:w-3.5" />
                </span>
                <span className="sm:hidden">Google STEP Track</span>
                <span className="hidden sm:inline">Google STEP &amp; SWE Internships Track</span>
              </span>
              <span className="group/loc hidden items-center gap-1.5 rounded-full border border-current/25 bg-black/15 px-3 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-medium uppercase leading-none tracking-[0.06em] transition-colors duration-200 hover:border-[#ef5530]/60 sm:inline-flex lg:px-3.5 lg:text-xs">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
                <MapPin className="h-3 w-3 shrink-0 text-[#ef5530] transition-transform duration-200 group-hover/loc:-translate-y-0.5 lg:h-3.5 lg:w-3.5" />
                <span className="transition-transform duration-200 group-hover/loc:translate-x-0.5">
                  Noida / Greater Noida · Hybrid &amp; On-site
                </span>
              </span>
            </div>

            {/* Green Circle Text Replacement: LoanEMI Calculator Shimmer + Wave Style in Portfolio Colors */}
            <div className="mt-2.5 select-none sm:mt-3.5 lg:mt-4">
              <div className="overflow-hidden pt-0.5 pb-3.5 sm:pb-4 lg:pb-5">
                <h1
                  aria-label="SHAURYA BHATIA"
                  className="font-condensed text-[clamp(2.05rem,8.4vw,8.4rem)] uppercase tracking-[-0.025em] leading-[0.86]"
                >
                  <span
                    data-hero-word="first"
                    className="hero-word-primary inline-block whitespace-nowrap"
                  >
                    {"SHAURYA".split("").map((ch, cIdx) => (
                      <span
                        key={`shaurya-${cIdx}`}
                        data-gsap-char
                        className="group/char inline-block"
                      >
                        <span
                          style={{ animationDelay: `${cIdx * 70}ms` }}
                          className="hero-char-wave inline-block group-hover/char:-translate-y-1.5 group-hover/char:scale-110"
                        >
                          {ch}
                        </span>
                      </span>
                    ))}
                  </span>{" "}
                  <span
                    data-hero-word="second"
                    data-gsap-char
                    className="relative inline-block whitespace-nowrap"
                  >
                    <span className="portfolio-text-shimmer inline-block transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.03]">
                      BHATIA
                    </span>
                    <span
                      data-hero-wave
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 -bottom-3.5 left-0 h-4 overflow-hidden sm:-bottom-4 sm:h-[18px] lg:-bottom-[18px] lg:h-[20px]"
                    >
                      <svg className="hero-wave-svg h-full w-full" fill="none">
                        <defs>
                          <pattern
                            id="hero-wave-pattern"
                            width="34"
                            height="18"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M0 9 Q8.5 2 17 9 T34 9"
                              stroke="currentColor"
                              strokeWidth="3.8"
                              strokeLinecap="round"
                            />
                          </pattern>
                        </defs>
                        <rect
                          x="0"
                          y="0"
                          width="125%"
                          height="100%"
                          fill="url(#hero-wave-pattern)"
                          className="hero-wave-path"
                        />
                      </svg>
                    </span>
                  </span>
                </h1>
              </div>
              <div className="mt-1.5 flex flex-col gap-1.5 overflow-hidden sm:mt-2 md:flex-row md:flex-nowrap md:items-center md:gap-2.5 lg:gap-3">
                <span
                  data-gsap-char
                  className="group/port relative inline-block shrink-0 font-condensed text-[clamp(1.4rem,5.2vw,5.2rem)] uppercase tracking-tight leading-[0.88] text-[#ef5530] transition-transform duration-200 hover:-translate-y-0.5 hover:translate-x-1"
                >
                  PORTFOLIO
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-[2.5px] origin-left scale-x-0 rounded-full bg-current transition-transform duration-300 group-hover/port:scale-x-100"
                  />
                </span>
                <span className="relative min-w-0 flex-1 max-w-md pl-2 text-[10px] leading-snug opacity-90 md:pl-2.5 md:text-[11.5px] lg:pl-3 lg:text-sm">
                  <span
                    data-gsap-hero-vline
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-0 w-[2px] origin-top bg-[#ef5530]"
                  />
                  {IDENTITY.headline}
                </span>
              </div>
            </div>
          </div>

          {/* Orange Circle Replacement: Animated Count-Up Stat Stack (Side-by-side even on phone) */}
          <div
            data-gsap-hero-pop
            className="col-span-5 pt-0.5 sm:col-span-4 lg:pt-2"
          >
            <div
              onPointerMove={handleSpotlightMove}
              onPointerLeave={handleSpotlightLeave}
              className="relative overflow-hidden rounded-xl border border-[var(--hero-stats-border)] bg-[var(--hero-stats-bg)] p-2.5 text-[var(--hero-stats-fg)] shadow-xl sm:rounded-2xl sm:p-4 lg:p-5"
            >
              <div className="holo-card-glare" aria-hidden="true" />
              {HERO_STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  className="group/stat relative -mx-1.5 flex items-baseline justify-between gap-1.5 rounded-lg px-1.5 py-1.5 transition-colors duration-200 hover:bg-[#fff4d8]/5 sm:gap-3 sm:py-2 lg:gap-4 lg:py-2.5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-0 w-[2.5px] origin-center scale-y-0 rounded-full bg-[#ef5530] transition-transform duration-200 group-hover/stat:scale-y-100"
                  />
                  <span className="font-condensed text-xl tracking-tight text-[#ef5530] tabular-nums transition-transform duration-200 group-hover/stat:scale-110 group-hover/stat:translate-x-0.5 sm:text-3xl lg:text-4xl">
                    <AnimatedStatNumber target={stat.value} />
                  </span>
                  <span className="text-right font-[family-name:var(--font-display)] text-[8px] font-medium uppercase leading-tight tracking-[0.04em] opacity-90 transition-transform duration-200 group-hover/stat:-translate-x-0.5 sm:text-[11.5px] sm:tracking-[0.06em] lg:text-sm">
                    {stat.label}
                  </span>
                  {idx !== HERO_STATS.length - 1 ? (
                    <span
                      data-gsap-hero-line
                      className="absolute right-0 bottom-0 left-0 h-px origin-left bg-current/20"
                      aria-hidden="true"
                    >
                      <span className="absolute -top-[1.5px] right-0 h-1 w-1 rounded-full bg-[#ef5530]/75 transition-transform duration-200 group-hover/stat:scale-150" />
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* White Circle Replacement: Continuous Mouse-Draggable & Wheel-Scrollable 3D Project Carousel */}
        <div
          className="relative mt-2 touch-pan-y select-none sm:mt-3 md:-mt-3 lg:-mt-7"
          onMouseEnter={() => setIsPaused(true)}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          onWheel={handleStageWheel}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") stepBy(-1);
            if (e.key === "ArrowRight") stepBy(1);
          }}
          tabIndex={0}
          aria-label="3D Project Carousel — drag with mouse, swipe, or scroll horizontally"
        >
          <div
            data-gsap-hero-pop
            className={cn(
              "relative mx-auto flex h-[250px] w-full items-center justify-center sm:h-[312px] lg:h-[365px]",
              isDragging ? "cursor-grabbing" : "cursor-grab",
            )}
            style={{ perspective: "1350px" }}
          >
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute bottom-1 left-1/2 h-5 w-44 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(239,85,48,0.28)_0%,transparent_72%)] transition-transform duration-300 sm:h-6 sm:w-64",
                isDragging ? "scale-x-110 opacity-90" : "scale-x-100 opacity-75",
              )}
            />
            <div
              ref={stageInnerRef}
              style={{ transformStyle: "preserve-3d" }}
              className="relative flex h-full w-full items-center justify-center -rotate-2 transition-transform duration-150 ease-out lg:-rotate-3"
            >
              {ARC_PROJECT_ITEMS.map((item, idx) => (
                <article
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  data-center={idx === 0 ? "1" : "0"}
                  onPointerMove={(e) => {
                    if (e.currentTarget.dataset.center !== "1" || e.pointerType !== "mouse") return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const gx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
                    const gy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
                    e.currentTarget.style.setProperty("--gx", `${gx.toFixed(1)}%`);
                    e.currentTarget.style.setProperty("--gy", `${gy.toFixed(1)}%`);
                    e.currentTarget.dataset.glare = "1";
                  }}
                  onPointerLeave={(e) => {
                    e.currentTarget.dataset.glare = "0";
                  }}
                  onClick={(e) => {
                    if (didDragRef.current) return;
                    if (cardRefs.current[idx]?.dataset.center !== "1") {
                      selectIndex(idx);
                    } else {
                      onInspect(item.inspectable, getClickOrigin(e));
                    }
                  }}
                  style={{ backfaceVisibility: "hidden" }}
                  className={cn(
                    "group/card absolute w-[178px] cursor-pointer overflow-hidden rounded-2xl border p-3 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-colors duration-200 sm:w-[258px] sm:p-4 lg:w-[295px] lg:p-5",
                    "bg-[#120403] text-[#fff4d8] border-[#fff4d8]/20 hover:border-[#e5a97c]/70",
                    "data-[center=1]:border-[#ef5530] data-[center=1]:ring-1 data-[center=1]:ring-[#ef5530]/60 data-[center=1]:shadow-[0_26px_64px_rgba(239,85,48,0.28)]",
                  )}
                >
                  <div className="holo-card-glare" aria-hidden="true" />
                  <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate font-[family-name:var(--font-display)] text-[12.5px] font-bold tracking-tight text-[#fff4d8] sm:text-[17px] lg:text-xl">
                        {item.title}
                      </h2>
                      <p className="font-[family-name:var(--font-display)] text-[8px] font-medium uppercase tracking-[0.06em] text-[#e5a97c] sm:text-[9px] sm:tracking-[0.08em] lg:text-[10px]">
                        {item.subtitle}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-1.5 py-0.5 font-[family-name:var(--font-display)] text-[6.5px] font-bold uppercase tracking-[0.04em] sm:px-2 sm:text-[8.5px] sm:tracking-[0.05em] lg:px-2.5 lg:text-[10px] lg:tracking-[0.06em]",
                        item.isFlagship || item.isTopProject
                          ? "badge-glint bg-[#ef5530] text-[#fff4d8]"
                          : "bg-[#fff4d8] text-[#160504]",
                      )}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <p className="mt-1.5 truncate font-[family-name:var(--font-sans)] text-[9px] text-[#fcecd3]/80 sm:mt-2 sm:text-[10.5px] lg:text-[11px]">
                    {item.scope}
                  </p>

                  <div className="mt-2 sm:mt-2.5 lg:mt-3">
                    <ProjectCardArt id={item.id} />
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1.5 sm:mt-3 sm:gap-2 lg:mt-3.5">
                    <ShaderActionButton
                      variant="dark"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (didDragRef.current) return;
                        onInspect(item.inspectable, getClickOrigin(e));
                      }}
                      className="group/insp h-7 flex-1 px-2 text-[9px] sm:h-8 sm:px-2.5 sm:text-[10px] lg:h-9 lg:px-3 lg:text-[11px]"
                    >
                      <Layers className="h-3 w-3 transition-transform duration-200 group-hover/insp:scale-110 group-hover/insp:rotate-12 lg:h-3.5 lg:w-3.5" />
                      <span>Inspect Build</span>
                    </ShaderActionButton>

                    <a
                      href={item.liveUrl ?? item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (didDragRef.current) e.preventDefault();
                        e.stopPropagation();
                      }}
                      aria-label={`Open ${item.title}`}
                      className="group/launch inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fff4d8] text-[#160504] transition-all duration-150 hover:scale-110 hover:bg-[#ef5530] hover:text-[#fff4d8] active:scale-95 sm:h-8 sm:w-8 lg:h-9 lg:w-9"
                    >
                      <ExternalLink className="h-3 w-3 transition-transform duration-150 group-hover/launch:translate-x-0.5 group-hover/launch:-translate-y-0.5 lg:h-3.5 lg:w-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Interactive Mouse Slide Track + Carousel Controls Bar */}
          <div
            onWheel={handleTrackWheel}
            className="mt-3 flex flex-col gap-2.5 border-t border-current/20 pt-3.5 lg:gap-3 lg:pt-4"
          >
            {/* Dedicated Mouse-Draggable / Wheel-Scrollable Slider */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-current/25 bg-[#120403] px-3.5 py-2 text-[#fff4d8] shadow-md lg:px-4 lg:py-2.5">
              <div className="flex items-center gap-2 font-[family-name:var(--font-display)] text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#fcecd3] lg:text-xs">
                <span className="animate-drag-cue inline-flex">
                  <MoveHorizontal className="h-3.5 w-3.5 text-[#ef5530] lg:h-4 lg:w-4" />
                </span>
                <span>
                  Drag Cards or Slide Track (
                  <span key={activeIndex} className="animate-pop-check inline-block font-bold text-[#ef5530]">
                    {activeIndex + 1}
                  </span>
                  /{total})
                </span>
              </div>

              <input
                ref={rangeRef}
                type="range"
                min={0}
                max={total - 1}
                step={0.01}
                defaultValue={0}
                onPointerDown={() => {
                  sliderDraggingRef.current = true;
                }}
                onChange={(e) => {
                  const val = Number.parseFloat(e.target.value);
                  setAutoRotate(false);
                  const curMod = ((targetPosRef.current % total) + total) % total;
                  const cycleBase = targetPosRef.current - curMod;
                  targetPosRef.current = cycleBase + val;
                  wakeSpringRef.current();
                }}
                onPointerUp={() => {
                  sliderDraggingRef.current = false;
                  targetPosRef.current = Math.round(targetPosRef.current);
                  wakeSpringRef.current();
                }}
                onPointerCancel={() => {
                  sliderDraggingRef.current = false;
                  targetPosRef.current = Math.round(targetPosRef.current);
                  wakeSpringRef.current();
                }}
                aria-label="Slide 3D project carousel"
                className="h-2 w-full max-w-sm cursor-ew-resize accent-[#ef5530] sm:w-56 lg:w-64"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 md:flex-nowrap md:gap-2 lg:gap-4">
              <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  aria-label="Previous project card"
                  className="group inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/25 bg-[#120403] text-[#fff4d8] transition-all duration-150 hover:bg-[#ef5530] active:scale-90 lg:h-9 lg:w-9 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 lg:h-4 lg:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  aria-label="Next project card"
                  className="group inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/25 bg-[#120403] text-[#fff4d8] transition-all duration-150 hover:bg-[#ef5530] active:scale-90 lg:h-9 lg:w-9 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 lg:h-4 lg:w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-current/25 bg-[#120403] px-2.5 font-[family-name:var(--font-display)] text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#fff4d8] transition hover:bg-[#ef5530] active:scale-95 lg:h-9 lg:gap-1.5 lg:px-3.5 lg:text-xs cursor-pointer"
                >
                  {autoRotate ? (
                    <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef5530] opacity-75 motion-reduce:animate-none" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#ef5530]" />
                    </span>
                  ) : null}
                  {autoRotate ? (
                    <Pause key="pause" className="animate-pop-check h-3 w-3" />
                  ) : (
                    <Play key="play" className="animate-pop-check h-3 w-3" />
                  )}
                  <span>{autoRotate ? "Orbiting" : "Paused"}</span>
                </button>

                <div className="ml-0.5 flex items-center gap-1 lg:ml-1 lg:gap-1.5">
                  {ARC_PROJECT_ITEMS.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectIndex(i)}
                      aria-label={`Select ${item.title}`}
                      className={cn(
                        "h-2 rounded-full transition-all duration-200 hover:scale-125 cursor-pointer",
                        i === activeIndex
                          ? "w-5 bg-[#ef5530] shadow-[0_0_8px_rgba(239,85,48,0.65)] lg:w-6"
                          : "w-1.5 bg-current/35 hover:bg-current/60 lg:w-2",
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Magnetic Social Links + WebGL Star Portal CTA (always single row) */}
              <div
                data-gsap-hero-pop
                className="flex flex-nowrap items-center justify-between gap-1.5 md:justify-end lg:gap-2.5"
              >
                <Magnetic className="shrink-0">
                  <a
                    href={IDENTITY.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/cta inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-current/25 bg-[#120403] px-2.5 text-[10px] font-medium text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#ef5530] active:scale-95 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs"
                  >
                    <span data-magnetic-text className="inline-flex items-center gap-1 md:gap-1.5 lg:gap-2 will-change-transform">
                      <GitHubIcon className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/cta:scale-110 group-hover/cta:-rotate-6 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                      <span>GitHub</span>
                    </span>
                  </a>
                </Magnetic>

                <Magnetic className="shrink-0">
                  <a
                    href={IDENTITY.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/cta inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-current/25 bg-[#120403] px-2.5 text-[10px] font-medium text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#ef5530] active:scale-95 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs"
                  >
                    <span data-magnetic-text className="inline-flex items-center gap-1 md:gap-1.5 lg:gap-2 will-change-transform">
                      <LinkedInIcon className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/cta:scale-110 group-hover/cta:-rotate-6 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                      <span>LinkedIn</span>
                    </span>
                  </a>
                </Magnetic>

                <Magnetic className="shrink-0">
                  <a
                    href={IDENTITY.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/cta inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-current/25 bg-[#120403] px-2.5 text-[10px] font-medium text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#ef5530] active:scale-95 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs"
                  >
                    <span data-magnetic-text className="inline-flex items-center gap-1 md:gap-1.5 lg:gap-2 will-change-transform">
                      <InstagramIcon className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/cta:scale-110 group-hover/cta:rotate-6 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                      <span className="sm:hidden">Insta</span>
                      <span className="hidden sm:inline">Instagram</span>
                    </span>
                  </a>
                </Magnetic>

                {onOpenResume ? (
                  <Magnetic className="shrink-0">
                    <button
                      type="button"
                      onClick={(e) => onOpenResume(getClickOrigin(e))}
                      className="group/cta inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-[#160504]/25 bg-[#fff4d8] px-2.5 font-[family-name:var(--font-display)] text-[10px] font-bold text-[#160504] shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#ef5530] hover:text-[#fff4d8] active:scale-95 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs cursor-pointer"
                    >
                      <span data-magnetic-text className="inline-flex items-center gap-1 md:gap-1.5 lg:gap-2 will-change-transform">
                        <FileText className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:-rotate-6 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                        <span className="sm:hidden">Resume</span>
                        <span className="hidden sm:inline">Resume / CV</span>
                      </span>
                    </button>
                  </Magnetic>
                ) : null}

                <Magnetic className="shrink-0" strength={0.22}>
                  <ShaderActionButton
                    href="#directory"
                    variant="dark"
                    useWebGL
                    className="h-8 whitespace-nowrap px-2.5 text-[10px] shadow-xl md:h-9 md:px-3.5 md:text-[10.5px] lg:h-11 lg:px-6 lg:text-xs"
                  >
                    <span className="sm:hidden">
                      {FEATURED_PROJECTS.length + ENGINEERING_REPOS.length} Builds
                    </span>
                    <span className="hidden sm:inline">
                      Explore All {FEATURED_PROJECTS.length + ENGINEERING_REPOS.length} Builds
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-1 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                  </ShaderActionButton>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
