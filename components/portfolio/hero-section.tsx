"use client";

import * as React from "react";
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
import { HERO_STATS, CUSTOMER_WEBSITES, ENGINEERING_REPOS, FEATURED_PROJECTS, IDENTITY } from "@/lib/portfolio-data";
import { isScrollBusy } from "@/lib/scroll-activity";
import { cn } from "@/lib/utils";

interface ArcCardItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  scope: string;
  metric: string;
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
    const duration = 650;
    const startVal = Math.max(1, Math.floor(numeric * 0.4));
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(startVal + eased * (numeric - startVal)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [numeric]);

  return <span ref={spanRef}>{Number.isNaN(numeric) ? target : numeric}</span>;
}

export function HeroSection({
  onInspect,
  onOpenResume,
}: {
  onInspect: (item: InspectableProject) => void;
  onOpenResume?: () => void;
}) {
  const total = ARC_PROJECT_ITEMS.length;
  const heroSectionRef = React.useRef<HTMLElement>(null);
  const heroInViewRef = React.useRef(true);

  // Continuous float carousel driven via direct DOM refs (zero React re-renders on orbit)
  const [isDragging, setIsDragging] = React.useState(false);
  const [autoRotate, setAutoRotate] = React.useState(true);
  const [isPaused, setIsPaused] = React.useState(false);

  const posRef = React.useRef(0);
  const targetPosRef = React.useRef(0);
  const activeIdxRef = React.useRef(0);
  const rafRef = React.useRef(0);
  const wakeSpringRef = React.useRef<() => void>(() => {});
  const isDraggingRef = React.useRef(false);
  const dragStartClientX = React.useRef(0);
  const dragStartPos = React.useRef(0);
  const lastMoveClientX = React.useRef(0);
  const lastMoveTime = React.useRef(0);
  const velocityRef = React.useRef(0);
  const didDragRef = React.useRef(false);
  const stepXRef = React.useRef(260);
  const isMobileVpRef = React.useRef(false);

  const stageInnerRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const dotRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const sliderRef = React.useRef<HTMLInputElement | null>(null);
  const counterRef = React.useRef<HTMLSpanElement | null>(null);

  const applyCarouselDom = React.useCallback(
    (pos: number, vel: number) => {
      const mobile = isMobileVpRef.current;
      const stepX = stepXRef.current;
      const roundedIdx = ((Math.round(pos) % total) + total) % total;

      for (let idx = 0; idx < total; idx++) {
        const el = cardRefs.current[idx];
        if (!el) continue;

        let offset = (((idx - pos) % total) + total) % total;
        if (offset > total / 2) offset -= total;

        const absOffset = Math.abs(offset);
        const isVisible = mobile ? absOffset <= 2.3 : absOffset <= 2.45;
        const isCenter = absOffset < 0.45;

        const rotateY = mobile ? offset * 18 : offset * 24;
        const translateX = offset * stepX;
        const translateZ = mobile
          ? 120 - absOffset * 195
          : 90 - absOffset * 175;
        const translateY = absOffset * (mobile ? 8 : 12);
        const opacity = !isVisible ? 0 : Math.max(0.25, 1 - absOffset * 0.22);
        const scale = Math.max(0.72, 1 - absOffset * 0.11);
        const rotateZ = isVisible
          ? Math.max(-3.6, Math.min(3.6, vel * 16))
          : 0;

        el.style.transform = `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(1)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = isVisible ? "visible" : "hidden";
        el.style.zIndex = String(Math.round(30 - absOffset * 5));
        el.style.pointerEvents = isVisible ? "auto" : "none";
        el.dataset.center = isCenter ? "1" : "0";
      }

      if (sliderRef.current && vel !== 0) {
        sliderRef.current.value = (((pos % total) + total) % total).toFixed(3);
      }
      if (activeIdxRef.current !== roundedIdx) {
        activeIdxRef.current = roundedIdx;
        if (counterRef.current) {
          counterRef.current.textContent = `Drag Cards or Slide Track (${roundedIdx + 1}/${total})`;
        }
        if (sliderRef.current) {
          sliderRef.current.value = String(roundedIdx);
        }
        for (let i = 0; i < total; i++) {
          const dot = dotRefs.current[i];
          if (dot) dot.dataset.active = i === roundedIdx ? "1" : "0";
        }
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

  // Demand-driven spring RAF loop: updates DOM transforms directly and pauses at rest or off-screen
  React.useEffect(() => {
    const tick = () => {
      if (!heroInViewRef.current || (!isDraggingRef.current && isScrollBusy())) {
        rafRef.current = 0;
        return;
      }
      const diff = targetPosRef.current - posRef.current;
      if (Math.abs(diff) > 0.0005) {
        const factor = isDraggingRef.current ? 0.42 : 0.14;
        const delta = diff * factor;
        posRef.current += delta;
        applyCarouselDom(posRef.current, delta);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        if (posRef.current !== targetPosRef.current) {
          posRef.current = targetPosRef.current;
        }
        applyCarouselDom(posRef.current, 0);
      }
    };

    const wake = () => {
      if (!rafRef.current && heroInViewRef.current) {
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

  const setCarouselTarget = React.useCallback((nextOrFn: number | ((prev: number) => number)) => {
    targetPosRef.current =
      typeof nextOrFn === "function"
        ? nextOrFn(targetPosRef.current)
        : nextOrFn;
    wakeSpringRef.current();
  }, []);

  // Track hero visibility via ref without re-rendering 800-line Hero tree mid-scroll
  React.useEffect(() => {
    const node = heroSectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        heroInViewRef.current = Boolean(entry?.isIntersecting);
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Auto-orbit when idle, visible, and not dragging/hovered/scrolling
  React.useEffect(() => {
    if (!autoRotate || isPaused || isDragging) return;
    const timer = window.setInterval(() => {
      if (!heroInViewRef.current || isScrollBusy()) return;
      setCarouselTarget((prev) => Math.round(prev) + 1);
    }, 2900);
    return () => window.clearInterval(timer);
  }, [autoRotate, isPaused, isDragging, setCarouselTarget]);

  // Window-level pointer drag listeners so dragging never drops off-card
  React.useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartClientX.current;
      if (Math.abs(dx) > 6) {
        didDragRef.current = true;
      }
      const now = performance.now();
      const dt = Math.max(1, now - lastMoveTime.current);
      const stepDx = e.clientX - lastMoveClientX.current;
      velocityRef.current = -stepDx / stepXRef.current / (dt / 16.67);
      lastMoveClientX.current = e.clientX;
      lastMoveTime.current = now;

      setCarouselTarget(dragStartPos.current - dx / stepXRef.current);
    };

    const onWindowPointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);

      // Apply flick momentum and snap cleanly to nearest card
      const momentum = Math.max(-2.2, Math.min(2.2, velocityRef.current * 3.5));
      setCarouselTarget(Math.round(targetPosRef.current + momentum));
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    };

    window.addEventListener("pointermove", onWindowPointerMove);
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerUp);
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
    };
  }, [setCarouselTarget]);

  const stepBy = (delta: number) => {
    setCarouselTarget((prev) => Math.round(prev) + delta);
  };

  const selectIndex = (index: number) => {
    const curMod = ((Math.round(targetPosRef.current) % total) + total) % total;
    let diff = index - curMod;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    setCarouselTarget((prev) => Math.round(prev) + diff);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow interactive buttons/links inside cards to click normally without starting drag unless dragged
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDraggingRef.current = true;
    setIsDragging(true);
    didDragRef.current = false;
    dragStartClientX.current = e.clientX;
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
    stageInnerRef.current.style.transform = `rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 11).toFixed(2)}deg) rotate(-2.5deg)`;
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
    const next = targetPosRef.current + delta / 260;
    setCarouselTarget(next);
    if (wheelSnapTimeout.current) window.clearTimeout(wheelSnapTimeout.current);
    wheelSnapTimeout.current = window.setTimeout(() => {
      setCarouselTarget(Math.round(targetPosRef.current));
    }, 180);
  };

  // Wheel directly on the slider track always slides cards left/right
  const handleTrackWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 2) return;
    e.preventDefault();
    setCarouselTarget(targetPosRef.current + (delta > 0 ? 1 : -1));
  };

  return (
    <section
      ref={heroSectionRef}
      id="hero"
      className="tech-surface relative overflow-hidden bg-[var(--band-hero-bg)] text-[var(--band-hero-fg)] pt-4 pb-10 sm:pt-5 sm:pb-11 lg:pt-7 lg:pb-14"
    >
      <HeroTechBackdrop />
      {/* Static radial-gradient ambient glows (zero composite orb keyframes competing with Canvas & 3D carousel) */}
      <div
        className="pointer-events-none absolute -top-24 left-1/4 z-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(239,85,48,0.26)_0%,transparent_68%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 bottom-10 z-0 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(229,169,124,0.2)_0%,transparent_68%)]"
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
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ef5530] px-2 py-1 font-[family-name:var(--font-display)] text-[9px] font-semibold uppercase leading-none tracking-[0.05em] text-[#fff4d8] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[10.5px] sm:tracking-[0.06em] lg:px-3.5 lg:text-xs">
                <span className="inline-flex">
                  <Sparkles className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3 lg:h-3.5 lg:w-3.5" />
                </span>
                <span className="sm:hidden">Google STEP Track</span>
                <span className="hidden sm:inline">Google STEP &amp; SWE Internships Track</span>
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-current/25 bg-black/15 px-3 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-medium uppercase leading-none tracking-[0.06em] sm:inline-flex lg:px-3.5 lg:text-xs">
                <MapPin className="h-3 w-3 shrink-0 text-[#ef5530] lg:h-3.5 lg:w-3.5" />
                Noida / Greater Noida · Hybrid &amp; On-site
              </span>
            </div>

            {/* Green Circle Text Replacement: GSAP Split-Char Kinetic Wave Reveal */}
            <div className="mt-2.5 select-none sm:mt-3.5 lg:mt-4">
              <div className="overflow-hidden">
                <h1
                  aria-label="SHAURYA BHATIA"
                  className="font-condensed text-[clamp(2.05rem,8.4vw,8.4rem)] uppercase tracking-[-0.025em] leading-[0.86]"
                >
                  {"SHAURYA BHATIA".split(" ").map((word, wIdx) => (
                    <React.Fragment key={word}>
                      {wIdx > 0 ? " " : null}
                      <span className="inline-block whitespace-nowrap">
                        {word.split("").map((ch, cIdx) => (
                          <span
                            key={`${word}-${cIdx}`}
                            data-gsap-char
                            className="inline-block"
                          >
                            {ch}
                          </span>
                        ))}
                      </span>
                    </React.Fragment>
                  ))}
                </h1>
              </div>
              <div className="mt-1.5 flex flex-col gap-1.5 overflow-hidden sm:mt-2 md:flex-row md:flex-nowrap md:items-center md:gap-2.5 lg:gap-3">
                <span
                  data-gsap-char
                  className="inline-block shrink-0 font-condensed text-[clamp(1.4rem,5.2vw,5.2rem)] uppercase tracking-tight leading-[0.88] text-[#ef5530]"
                >
                  PORTFOLIO
                </span>
                <span
                  className="min-w-0 flex-1 max-w-md border-l-2 border-[#ef5530] pl-2 text-[10px] leading-snug opacity-90 md:pl-2.5 md:text-[11.5px] lg:pl-3 lg:text-sm"
                >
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
            <div className="rounded-xl border border-[var(--hero-stats-border)] bg-[var(--hero-stats-bg)] p-2.5 text-[var(--hero-stats-fg)] shadow-xl sm:rounded-2xl sm:p-4 lg:p-5">
              {HERO_STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  className="relative flex items-baseline justify-between gap-1.5 py-1.5 sm:gap-3 sm:py-2 lg:gap-4 lg:py-2.5"
                >
                  <span className="font-condensed text-xl tracking-tight text-[#ef5530] sm:text-3xl lg:text-4xl">
                    <AnimatedStatNumber target={stat.value} />
                  </span>
                  <span className="text-right font-[family-name:var(--font-display)] text-[8px] font-medium uppercase leading-tight tracking-[0.04em] opacity-90 sm:text-[11.5px] sm:tracking-[0.06em] lg:text-sm">
                    {stat.label}
                  </span>
                  {idx !== HERO_STATS.length - 1 ? (
                    <span
                      className="absolute right-0 bottom-0 left-0 h-px origin-left bg-current/20"
                      aria-hidden="true"
                    />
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
              ref={stageInnerRef}
              style={{ transformStyle: "preserve-3d" }}
              className="relative flex h-full w-full items-center justify-center -rotate-2 transition-transform duration-200 ease-out lg:-rotate-3"
            >
              {ARC_PROJECT_ITEMS.map((item, idx) => {
                return (
                  <article
                    key={item.id}
                    data-center={idx === 0 ? "1" : "0"}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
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
                    onClick={() => {
                      if (didDragRef.current) return;
                      if (idx !== activeIdxRef.current) {
                        selectIndex(idx);
                      } else {
                        onInspect(item.inspectable);
                      }
                    }}
                    style={{
                      backfaceVisibility: "hidden",
                    }}
                    className={cn(
                      "absolute w-[178px] cursor-pointer overflow-hidden rounded-2xl border p-3 shadow-xl transition-colors duration-200 sm:w-[258px] sm:p-4 lg:w-[295px] lg:p-5",
                      "bg-[#120403] text-[#fff4d8]",
                      "border-[#fff4d8]/20 hover:border-[#e5a97c]/70 data-[center=1]:border-[#ef5530] data-[center=1]:ring-1 data-[center=1]:ring-[#ef5530]/60",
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
                      <span className="shrink-0 rounded-full bg-[#fff4d8] px-1.5 py-0.5 font-[family-name:var(--font-display)] text-[6.5px] font-bold uppercase tracking-[0.04em] text-[#160504] sm:px-2 sm:text-[8.5px] sm:tracking-[0.05em] lg:px-2.5 lg:text-[10px] lg:tracking-[0.06em]">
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
                          onInspect(item.inspectable);
                        }}
                        className="h-7 flex-1 px-2 text-[9px] sm:h-8 sm:px-2.5 sm:text-[10px] lg:h-9 lg:px-3 lg:text-[11px]"
                      >
                        <Layers className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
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
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fff4d8] text-[#160504] transition-all duration-150 hover:scale-110 hover:bg-[#ef5530] hover:text-[#fff4d8] active:scale-95 sm:h-8 sm:w-8 lg:h-9 lg:w-9"
                      >
                        <ExternalLink className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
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
                <span className="inline-flex">
                  <MoveHorizontal className="h-3.5 w-3.5 text-[#ef5530] lg:h-4 lg:w-4" />
                </span>
                <span ref={counterRef}>Drag Cards or Slide Track (1/{total})</span>
              </div>

              <input
                ref={sliderRef}
                type="range"
                min={0}
                max={total - 1}
                step={0.01}
                defaultValue={0}
                onChange={(e) => {
                  const val = Number.parseFloat(e.target.value);
                  setAutoRotate(false);
                  const curMod = ((targetPosRef.current % total) + total) % total;
                  const cycleBase = targetPosRef.current - curMod;
                  setCarouselTarget(cycleBase + val);
                }}
                onPointerUp={() => {
                  setCarouselTarget(Math.round(targetPosRef.current));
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
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/25 bg-[#120403] text-[#fff4d8] transition-transform duration-150 hover:bg-[#ef5530] active:scale-92 lg:h-9 lg:w-9 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  aria-label="Next project card"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/25 bg-[#120403] text-[#fff4d8] transition-transform duration-150 hover:bg-[#ef5530] active:scale-92 lg:h-9 lg:w-9 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-current/25 bg-[#120403] px-2.5 font-[family-name:var(--font-display)] text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#fff4d8] transition hover:bg-[#ef5530] lg:h-9 lg:gap-1.5 lg:px-3.5 lg:text-xs cursor-pointer"
                >
                  {autoRotate ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                  <span>{autoRotate ? "Orbiting" : "Paused"}</span>
                </button>

                <div className="ml-0.5 flex items-center gap-1 lg:ml-1 lg:gap-1.5">
                  {ARC_PROJECT_ITEMS.map((item, i) => (
                    <button
                      key={item.id}
                      ref={(el) => {
                        dotRefs.current[i] = el;
                      }}
                      data-active={i === 0 ? "1" : "0"}
                      type="button"
                      onClick={() => selectIndex(i)}
                      aria-label={`Select ${item.title}`}
                      className="h-2 w-1.5 rounded-full bg-current/35 transition-all hover:bg-current/60 data-[active=1]:w-5 data-[active=1]:bg-[#ef5530] lg:w-2 lg:data-[active=1]:w-6 cursor-pointer"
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
                    className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-current/25 bg-[#120403] px-2.5 text-[10px] font-medium text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#ef5530] active:scale-97 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs"
                  >
                    <GitHubIcon className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                    <span>GitHub</span>
                  </a>
                </Magnetic>

                <Magnetic className="shrink-0">
                  <a
                    href={IDENTITY.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-current/25 bg-[#120403] px-2.5 text-[10px] font-medium text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#ef5530] active:scale-97 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs"
                  >
                    <LinkedInIcon className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                    <span>LinkedIn</span>
                  </a>
                </Magnetic>

                <Magnetic className="shrink-0">
                  <a
                    href={IDENTITY.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-current/25 bg-[#120403] px-2.5 text-[10px] font-medium text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#ef5530] active:scale-97 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs"
                  >
                    <InstagramIcon className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                    <span className="sm:hidden">Insta</span>
                    <span className="hidden sm:inline">Instagram</span>
                  </a>
                </Magnetic>

                {onOpenResume ? (
                  <Magnetic className="shrink-0">
                    <button
                      type="button"
                      onClick={onOpenResume}
                      className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-[#160504]/25 bg-[#fff4d8] px-2.5 font-[family-name:var(--font-display)] text-[10px] font-bold text-[#160504] shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#ef5530] hover:text-[#fff4d8] active:scale-97 md:h-8 md:gap-1.5 md:px-2.5 md:text-[10.5px] lg:h-10 lg:gap-2 lg:px-4 lg:text-xs cursor-pointer"
                    >
                      <FileText className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                      <span className="sm:hidden">Resume</span>
                      <span className="hidden sm:inline">Resume / CV</span>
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
                    <span className="sm:hidden">12 Builds</span>
                    <span className="hidden sm:inline">Explore All 12 Builds</span>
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
