"use client";

import * as React from "react";
import gsap from "gsap";

export function Magnetic({
  children,
  strength = 0.28,
  textStrength,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  textStrength?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!finePointer || reduced) return undefined;

    // Differential displacement so button text glides slightly further than its outer container
    const resolvedTextStrength = textStrength ?? strength * 1.48;
    const extraTextStrength = Math.max(0.06, resolvedTextStrength - strength);
    const textEl = el.querySelector<HTMLElement>("[data-magnetic-text]");

    const xTo = gsap.quickTo(el, "x", { duration: 0.42, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.42, ease: "power3.out" });
    const textXTo = textEl
      ? gsap.quickTo(textEl, "x", { duration: 0.36, ease: "power3.out" })
      : null;
    const textYTo = textEl
      ? gsap.quickTo(textEl, "y", { duration: 0.36, ease: "power3.out" })
      : null;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const rawDx = e.clientX - (rect.left + rect.width / 2);
      const rawDy = e.clientY - (rect.top + rect.height / 2);
      xTo(rawDx * strength);
      yTo(rawDy * strength);
      if (textXTo && textYTo) {
        textXTo(rawDx * extraTextStrength);
        textYTo(rawDy * extraTextStrength);
      }
    };

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: "elastic.out(1, 0.35)",
      });
      if (textEl) {
        gsap.to(textEl, {
          x: 0,
          y: 0,
          duration: 0.58,
          ease: "elastic.out(1, 0.38)",
        });
      }
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [strength, textStrength]);

  return (
    <div
      ref={ref}
      className={`relative inline-block md:before:pointer-events-auto md:before:absolute md:before:-inset-1.5 md:before:-z-10 md:before:content-[''] ${className}`}
    >
      {children}
    </div>
  );
}
