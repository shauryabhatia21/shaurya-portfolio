"use client";

import * as React from "react";
import { ShaderButtons } from "@designcodeio/threeui/components/ShaderButtons";
import "@designcodeio/threeui/style.css";

export function StarPortalFrame({
  className = "",
}: {
  className?: string;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(false);

  // Lazy-mount the WebGL + dual Canvas2D ThreeUI portal ahead of viewport so it fades in cleanly without frame hitches
  React.useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "650px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      className={`shader-frame relative h-[150px] overflow-hidden rounded-2xl border-2 border-[#fff4d8]/25 bg-[#0d0a12] shadow-2xl md:h-[124px] lg:h-[136px] ${className}`}
    >
      {/* Seamless cosmic starfield skeleton underneath ThreeUI Star Portal */}
      <div
        aria-hidden="true"
        className="skeleton-shimmer pointer-events-none absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(239,85,48,0.22),transparent_55%),radial-gradient(circle_at_75%_65%,rgba(229,169,124,0.18),transparent_50%),linear-gradient(135deg,#120403,#1d0a16_55%,#0d0a12)]"
      >
        <div className="h-9 w-40 rounded-full border border-[#fff4d8]/25 bg-[#fff4d8]/10" />
      </div>

      {inView ? (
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
