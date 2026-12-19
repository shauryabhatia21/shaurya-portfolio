"use client";

import * as React from "react";
import { ShaderButtons } from "@designcodeio/threeui/components/ShaderButtons";
import "@designcodeio/threeui/style.css";

export function StarPortalFrame({
  className = "",
}: {
  className?: string;
}) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={`shader-frame relative overflow-hidden rounded-2xl border-2 border-[#fff4d8]/25 bg-[#0d0a12] shadow-2xl ${className}`}
      style={{ height: "136px" }}
    >
      {/* Instant cosmic starfield backdrop so slow lazy shader load or WebGL throttling never renders an empty box */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(239,85,48,0.22),transparent_55%),radial-gradient(circle_at_75%_65%,rgba(229,169,124,0.18),transparent_50%),linear-gradient(135deg,#120403,#1d0a16_55%,#0d0a12)]"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#fff4d8]/25 bg-[#120403]/80 px-4 py-1.5 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#fff4d8]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#ef5530]" />
          <span>Interactive Star Portal · 2026</span>
        </div>
      </div>

      {mounted ? (
        <div className="relative z-10 h-full w-full">
          <ShaderButtons
            mode="dark"
            hue={0}
            saturation={1.0}
            brightness={1.0}
          />
        </div>
      ) : null}
    </div>
  );
}
