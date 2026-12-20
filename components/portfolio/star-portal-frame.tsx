"use client";

import * as React from "react";
import { ShaderButtons } from "@designcodeio/threeui/components/ShaderButtons";
import "@designcodeio/threeui/style.css";
import { isScrollBusy, onScrollSettled } from "@/lib/scroll-activity";

export function StarPortalFrame({
  className = "",
}: {
  className?: string;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(false);
  const [mountShader, setMountShader] = React.useState(false);
  const [portalReady, setPortalReady] = React.useState(false);

  // Lazy-mount the WebGL + dual Canvas2D ThreeUI portal only when scrolled right near #contact
  React.useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting));
      },
      { rootMargin: "40px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Wait until user interacts OR scrolls to #contact and pauses continuously for 1.25s before loading ThreeUI iframe
  React.useEffect(() => {
    if (!inView || mountShader) return;
    let timer = 0;
    let cancelSettled: (() => void) | null = null;
    const schedule = () => {
      if (!isScrollBusy(1250)) {
        timer = window.setTimeout(() => {
          if (!isScrollBusy(1250)) setMountShader(true);
          else cancelSettled = onScrollSettled(() => setMountShader(true), 1250);
        }, 250);
      } else {
        cancelSettled = onScrollSettled(() => setMountShader(true), 1250);
      }
    };
    schedule();
    return () => {
      if (timer) window.clearTimeout(timer);
      cancelSettled?.();
    };
  }, [inView, mountShader]);

  React.useEffect(() => {
    if (!mountShader || portalReady) return;
    const host = hostRef.current;
    if (!host) return;

    let timer = 0;
    const markReady = () => {
      timer = window.setTimeout(() => setPortalReady(true), 240);
    };

    const bindIframe = () => {
      const iframe = host.querySelector("iframe");
      if (!iframe) return false;
      if (iframe.contentDocument?.readyState === "complete") {
        markReady();
      } else {
        iframe.addEventListener("load", markReady, { once: true });
      }
      return true;
    };

    if (bindIframe()) {
      return () => {
        if (timer) window.clearTimeout(timer);
      };
    }

    const mo = new MutationObserver(() => {
      if (bindIframe()) mo.disconnect();
    });
    mo.observe(host, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [mountShader, portalReady]);

  return (
    <div
      ref={hostRef}
      onPointerEnter={() => {
        if (!mountShader) setMountShader(true);
      }}
      onFocus={() => {
        if (!mountShader) setMountShader(true);
      }}
      className={`shader-frame relative h-[150px] overflow-hidden rounded-2xl border-2 border-[#fff4d8]/25 bg-[#0d0a12] shadow-2xl md:h-[124px] lg:h-[136px] ${className}`}
    >
      {/* Instant cosmic starfield backdrop so slow lazy shader load or WebGL throttling never renders an empty box */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_30%,rgba(239,85,48,0.22),transparent_55%),radial-gradient(circle_at_75%_65%,rgba(229,169,124,0.18),transparent_50%),linear-gradient(135deg,#120403,#1d0a16_55%,#0d0a12)]"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#fff4d8]/25 bg-[#120403]/80 px-4 py-1.5 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] text-[#fff4d8]">
          <span className="h-2 w-2 rounded-full bg-[#ef5530]" />
          <span>Interactive Star Portal · 2026</span>
        </div>
      </div>

      {mountShader ? (
        <div
          className={`relative z-10 h-full w-full transition-opacity duration-500 ${
            portalReady ? "opacity-100" : "opacity-0"
          }`}
        >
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
