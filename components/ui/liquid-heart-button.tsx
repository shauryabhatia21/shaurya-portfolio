"use client";

import * as React from "react";
import { useProjectLike } from "@/lib/interaction-utils";
import { cn } from "@/lib/utils";

const SPLASH_DROPLETS = [
  { cx: 9, cy: 4, dx: "-5px", dy: "-7px", delay: "160ms", r: 1.55 },
  { cx: 16, cy: 3.5, dx: "0px", dy: "-9px", delay: "210ms", r: 1.9 },
  { cx: 23, cy: 4, dx: "5px", dy: "-7px", delay: "175ms", r: 1.55 },
  { cx: 12.5, cy: 2.5, dx: "-3px", dy: "-10px", delay: "250ms", r: 1.25 },
] as const;

export function LiquidHeartButton({
  projectId,
  title,
  section = "Projects",
  showLabel = false,
  className,
}: {
  projectId: string;
  title: string;
  section?: string;
  showLabel?: boolean;
  className?: string;
}) {
  const [liked, toggle] = useProjectLike(projectId, title, section);
  const [splashKey, setSplashKey] = React.useState(0);
  const clipId = React.useId();
  const gradId = React.useId();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const nextLiked = toggle();
    if (nextLiked) {
      setSplashKey((k) => k + 1);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={liked}
      aria-label={liked ? `Remove appreciation for ${title}` : `Appreciate ${title}`}
      data-track-managed="true"
      data-liked={liked ? "true" : "false"}
      className={cn(
        "group/heart relative inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full border px-2 font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.05em] transition-all duration-200 select-none active:scale-90 lg:h-8 lg:px-2.5 cursor-pointer",
        liked
          ? "border-[#ef5530]/80 bg-[#731e17]/70 text-[#fff4d8] shadow-[0_0_18px_rgba(239,85,48,0.38)]"
          : "border-[#fff4d8]/20 bg-[#1a0705] text-[#fcecd3]/80 hover:border-[#ef5530]/60 hover:text-[#fff4d8]",
        className,
      )}
    >
      <span
        key={splashKey}
        className={cn(
          "relative inline-flex h-4 w-4 shrink-0 items-center justify-center overflow-visible",
          liked && splashKey > 0 ? "animate-heart-pop" : "",
        )}
      >
        <svg viewBox="0 0 32 32" className="h-4 w-4 overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id={clipId}>
              <path d="M16 27.6s-9.6-6-11.5-12C3 11 5.5 6.5 10.3 6.5c2.6 0 4.5 1.4 5.7 3.3 1.2-1.9 3.1-3.3 5.7-3.3 4.8 0 7.3 4.5 5.8 9.1-1.9 6-11.5 12-11.5 12z" />
            </clipPath>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff4d8" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#ff7452" />
              <stop offset="100%" stopColor="#ef5530" />
            </linearGradient>
          </defs>

          {/* Liquid Pour & Wave Settling Inside Heart Cavity */}
          <g clipPath={`url(#${clipId})`}>
            <g className={cn("liquid-heart-level", liked && "is-filled")}>
              <path
                className="liquid-heart-wave"
                d="M-28 5 C-21 1.5 -14 8.5 -7 5 C0 1.5 7 8.5 14 5 C21 1.5 28 8.5 35 5 C42 1.5 49 8.5 56 5 L56 36 L-28 36 Z"
                fill={`url(#${gradId})`}
              />
            </g>
          </g>

          {/* Crisp Heart Rim */}
          <path
            d="M16 27.6s-9.6-6-11.5-12C3 11 5.5 6.5 10.3 6.5c2.6 0 4.5 1.4 5.7 3.3 1.2-1.9 3.1-3.3 5.7-3.3 4.8 0 7.3 4.5 5.8 9.1-1.9 6-11.5 12-11.5 12z"
            fill="none"
            stroke={liked ? "#ff886a" : "currentColor"}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {/* Subtle Pour Splash Droplets on Overflow Crest */}
          {liked && splashKey > 0
            ? SPLASH_DROPLETS.map((d, idx) => (
                <circle
                  key={idx}
                  cx={d.cx}
                  cy={d.cy}
                  r={d.r}
                  fill={idx % 2 === 0 ? "#fff4d8" : "#ef5530"}
                  style={
                    {
                      "--splash-x": d.dx,
                      "--splash-y": d.dy,
                      animationDelay: d.delay,
                    } as React.CSSProperties
                  }
                  className="liquid-heart-droplet"
                />
              ))
            : null}
        </svg>
      </span>

      {showLabel ? (
        <span>{liked ? "Appreciated" : "Appreciate"}</span>
      ) : null}
    </button>
  );
}
