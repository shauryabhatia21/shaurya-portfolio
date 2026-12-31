"use client";

import * as React from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { Search, X } from "lucide-react";
import type { ProjectCategory } from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

/**
 * Category filter bar with an elastic gliding pill indicator whose leading edge
 * accelerates first while its trailing edge follows closely behind.
 */
export function ElasticFilterTabs({
  categories,
  selected,
  onSelect,
}: {
  categories: readonly ProjectCategory[];
  selected: ProjectCategory;
  onSelect: (category: ProjectCategory) => void;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const prevBoundsRef = React.useRef<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const pillVisibleRef = React.useRef(false);
  const [pillReady, setPillReady] = React.useState(false);

  const pillX = useMotionValue(0);
  const pillY = useMotionValue(0);
  const pillWidth = useMotionValue(0);
  const pillHeight = useMotionValue(0);

  const syncPillToTab = React.useCallback(
    (instant: boolean) => {
      const container = containerRef.current;
      const btn = tabRefs.current[selected];
      if (!container || !btn) return;

      const nextLeft = btn.offsetLeft;
      const nextTop = btn.offsetTop;
      const nextWidth = btn.offsetWidth;
      const nextHeight = btn.offsetHeight;
      if (nextWidth <= 0 || nextHeight <= 0) return;

      const prev = prevBoundsRef.current;
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (instant || !prev || reduced) {
        pillX.set(nextLeft);
        pillY.set(nextTop);
        pillWidth.set(nextWidth);
        pillHeight.set(nextHeight);
        prevBoundsRef.current = {
          left: nextLeft,
          top: nextTop,
          width: nextWidth,
          height: nextHeight,
        };
        if (!pillVisibleRef.current) {
          pillVisibleRef.current = true;
          setPillReady(true);
        }
        return;
      }

      const prevRight = prev.left + prev.width;
      const nextRight = nextLeft + nextWidth;
      const movingRight = nextLeft >= prev.left;
      const sameRow = Math.abs(nextTop - prev.top) < 6;

      // Animate left & right independently via right edge composition:
      // leading edge shoots forward with snappy spring, trailing edge follows softly for elastic stretch.
      const leadSpring = { type: "spring" as const, stiffness: 560, damping: 30, mass: 0.7 };
      const trailSpring = {
        type: "spring" as const,
        stiffness: 350,
        damping: 26,
        mass: 0.85,
        delay: 0.045,
      };

      let rightMv = prevRight;
      let leftMv = prev.left;

      const updateClipRect = () => {
        const w = Math.max(24, rightMv - leftMv);
        pillX.set(leftMv);
        pillWidth.set(w);
      };

      const leftCtrl = animate(prev.left, nextLeft, {
        ...(sameRow ? (movingRight ? trailSpring : leadSpring) : leadSpring),
        onUpdate: (v) => {
          leftMv = v;
          updateClipRect();
        },
      });

      const rightCtrl = animate(prevRight, nextRight, {
        ...(sameRow ? (movingRight ? leadSpring : trailSpring) : leadSpring),
        onUpdate: (v) => {
          rightMv = v;
          updateClipRect();
        },
      });

      const topCtrl = animate(pillY, nextTop, {
        type: "spring",
        stiffness: 420,
        damping: 28,
      });
      const heightCtrl = animate(pillHeight, nextHeight, {
        type: "spring",
        stiffness: 420,
        damping: 28,
      });

      prevBoundsRef.current = {
        left: nextLeft,
        top: nextTop,
        width: nextWidth,
        height: nextHeight,
      };

      return () => {
        leftCtrl.stop();
        rightCtrl.stop();
        topCtrl.stop();
        heightCtrl.stop();
      };
    },
    [selected, pillX, pillY, pillWidth, pillHeight],
  );

  React.useLayoutEffect(() => {
    const cleanup = syncPillToTab(!pillVisibleRef.current);
    return cleanup;
  }, [syncPillToTab]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => {
      syncPillToTab(true);
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [syncPillToTab]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Filter projects by category"
      className="relative flex flex-wrap gap-1 rounded-2xl border border-current/20 bg-[#120403] p-1 text-[#fff4d8] md:flex-nowrap lg:gap-1.5 lg:p-1.5"
    >
      {/* Active Elastic Gliding Pill */}
      <motion.span
        aria-hidden="true"
        style={{
          x: pillX,
          y: pillY,
          width: pillWidth,
          height: pillHeight,
          opacity: pillReady ? 1 : 0,
        }}
        className="pointer-events-none absolute top-0 left-0 z-0 flex flex-col justify-end items-center rounded-xl bg-[#fff4d8] pb-0.5 shadow-sm will-change-transform"
      >
        <span className="h-[2px] w-4 rounded-full bg-[#ef5530]" />
      </motion.span>

      {categories.map((cat) => {
        const active = selected === cat;
        return (
          <button
            key={cat}
            ref={(el) => {
              tabRefs.current[cat] = el;
            }}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onSelect(cat)}
            className={cn(
              "animate-tap-ring relative z-10 whitespace-nowrap rounded-xl px-2.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.05em] transition-all duration-150 active:scale-95 lg:px-3.5 lg:py-2 lg:text-xs lg:tracking-[0.06em] cursor-pointer",
              active
                ? "font-bold text-[#160504]"
                : "text-[#fff4d8]/80 hover:-translate-y-0.5 hover:text-[#fff4d8]",
            )}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Compact search icon that smoothly expands its width & input opacity into a full search bar
 * while allowing surrounding filter controls to glide naturally.
 */
export function ExpandableDirectorySearch({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const isOpen = expanded || query.length > 0;

  const openSearch = () => {
    setExpanded(true);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    });
  };

  const closeOrClear = () => {
    if (query.length > 0) {
      onQueryChange("");
      inputRef.current?.focus();
    } else {
      setExpanded(false);
    }
  };

  return (
    <motion.div
      layout
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className={cn(
        "relative flex h-9 items-center overflow-hidden rounded-2xl border bg-[#120403] text-[#fff4d8] transition-colors duration-200 lg:h-11",
        isOpen
          ? "w-full max-w-[235px] border-[#ef5530]/75 pr-2.5 shadow-[0_8px_22px_-12px_rgba(239,85,48,0.65)] sm:w-[215px] lg:w-[240px]"
          : "w-9 border-current/25 hover:border-[#ef5530] lg:w-11",
      )}
    >
      <button
        type="button"
        onClick={isOpen ? () => inputRef.current?.focus() : openSearch}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Focus project search" : "Expand project search"}
        title="Search projects, stack or repos"
        className={cn(
          "animate-tap-ring group inline-flex h-full shrink-0 items-center justify-center text-[#ef5530] transition hover:text-[#fff4d8] cursor-pointer",
          isOpen ? "pl-2.5 pr-1" : "w-full",
        )}
      >
        <Search
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-200 lg:h-4 lg:w-4",
            isOpen ? "scale-105 -rotate-12" : "group-hover:scale-110",
          )}
        />
      </button>

      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onQueryChange("");
            setExpanded(false);
          }
        }}
        onBlur={() => {
          if (query.trim().length === 0) setExpanded(false);
        }}
        placeholder="Search stack, app..."
        aria-label="Search projects by name, tech stack, or summary"
        tabIndex={isOpen ? 0 : -1}
        className={cn(
          "min-w-0 flex-1 bg-transparent font-[family-name:var(--font-sans)] text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/50 focus:outline-none transition-all duration-200",
          isOpen
            ? "ml-1.5 w-full opacity-100"
            : "pointer-events-none ml-0 w-0 opacity-0",
        )}
      />

      {query.trim().length > 0 ? (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530] animate-ping motion-reduce:animate-none"
        />
      ) : null}

      {isOpen ? (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={closeOrClear}
          aria-label={query.length > 0 ? "Clear search" : "Collapse search"}
          className="ml-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#731e17]/75 text-[#fff4d8] transition-all duration-200 hover:rotate-90 hover:bg-[#ef5530] active:scale-90 cursor-pointer"
        >
          <X className="h-3 w-3" />
        </button>
      ) : null}
    </motion.div>
  );
}
