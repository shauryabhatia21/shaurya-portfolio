"use client";

import * as React from "react";
import type { ScrollTrigger as _ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

export type { _ScrollTrigger as PortfolioScrollTrigger, Lenis as PortfolioLenis };

export function SmoothScrollAndGsap({
  children,
}: {
  children: React.ReactNode;
}) {
  React.useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return undefined;

    // Native compositor smooth scrolling (avoids Lenis synchronous scrollTop reads on scroll events)
    const scrollToSelector = (href: string) => {
      const dest = document.querySelector<HTMLElement>(href);
      if (!dest) return;
      const top = Math.max(
        0,
        dest.getBoundingClientRect().top + window.scrollY - 64,
      );
      window.scrollTo({ top, behavior: "smooth" });
    };

    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!target) return;
      const hash = target.getAttribute("href");
      if (!hash || hash === "#") return;
      if (!document.querySelector(hash)) return;
      e.preventDefault();
      scrollToSelector(hash);
    };

    const onCustomScroll = (e: Event) => {
      const href = (e as CustomEvent<{ href?: string }>).detail?.href;
      if (href) scrollToSelector(href);
    };

    document.addEventListener("click", onAnchorClick);
    window.addEventListener("sb-scroll-to", onCustomScroll);

    let removeMarqueeListeners: (() => void) | undefined;
    let removeRevealObserver: (() => void) | undefined;

    // Zero-JS-overhead compositor CSS marquee (`animate-logo-marquee`) + pointer drag scrub
    const marqueeTrack = document.querySelector<HTMLElement>(
      "[data-gsap-marquee]",
    );
    const marqueeViewport = marqueeTrack?.parentElement ?? null;
    let marqueeHovered = false;
    let marqueeDragging = false;
    let marqueeInView = false;
    let dragStartX = 0;
    let dragOffsetPx = 0;
    let currentOffsetPx = 0;
    let dragMoved = false;

    if (marqueeTrack) {
      marqueeTrack.classList.add("animate-logo-marquee");
      marqueeTrack.style.animationPlayState = "paused";

      const onMarqueeEnter = () => {
        marqueeHovered = true;
        marqueeTrack.style.animationPlayState = "paused";
      };
      const onMarqueeLeave = () => {
        marqueeHovered = false;
        if (!marqueeDragging && marqueeInView) {
          marqueeTrack.style.animationPlayState = "running";
        }
      };

      const stopClickOnce = (ev: MouseEvent) => {
        ev.preventDefault();
        ev.stopPropagation();
      };

      const onMarqueePointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        marqueeDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        marqueeTrack.classList.remove("animate-logo-marquee");
        const halfWidth = Math.max(240, marqueeTrack.scrollWidth / 2);
        dragOffsetPx = ((currentOffsetPx % halfWidth) - halfWidth) % halfWidth;
      };

      const onWindowPointerMove = (e: PointerEvent) => {
        if (!marqueeDragging) return;
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 6) dragMoved = true;
        const halfWidth = Math.max(240, marqueeTrack.scrollWidth / 2);
        const raw = (dragOffsetPx + dx) % halfWidth;
        currentOffsetPx = raw > 0 ? raw - halfWidth : raw;
        marqueeTrack.style.transform = `translate3d(${currentOffsetPx.toFixed(1)}px, 0, 0)`;
      };

      const onWindowPointerUp = () => {
        if (!marqueeDragging) return;
        marqueeDragging = false;
        if (dragMoved && marqueeViewport) {
          marqueeViewport.addEventListener("click", stopClickOnce, {
            capture: true,
            once: true,
          });
          window.setTimeout(() => {
            marqueeViewport.removeEventListener("click", stopClickOnce, {
              capture: true,
            });
          }, 80);
        }
        marqueeTrack.style.transform = "";
        marqueeTrack.classList.add("animate-logo-marquee");
        marqueeTrack.style.animationPlayState =
          !marqueeHovered && marqueeInView ? "running" : "paused";
      };

      let marqueeObserver: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== "undefined" && marqueeViewport) {
        marqueeObserver = new IntersectionObserver(
          ([entry]) => {
            marqueeInView = Boolean(entry?.isIntersecting);
            if (!marqueeDragging) {
              marqueeTrack.style.animationPlayState =
                marqueeInView && !marqueeHovered ? "running" : "paused";
            }
          },
          { rootMargin: "120px 0px" },
        );
        marqueeObserver.observe(marqueeViewport);
      } else {
        marqueeInView = true;
        marqueeTrack.style.animationPlayState = "running";
      }

      marqueeTrack.addEventListener("pointerenter", onMarqueeEnter);
      marqueeTrack.addEventListener("pointerleave", onMarqueeLeave);
      marqueeViewport?.addEventListener("pointerdown", onMarqueePointerDown);
      window.addEventListener("pointermove", onWindowPointerMove);
      window.addEventListener("pointerup", onWindowPointerUp);
      window.addEventListener("pointercancel", onWindowPointerUp);

      removeMarqueeListeners = () => {
        marqueeObserver?.disconnect();
        marqueeTrack.removeEventListener("pointerenter", onMarqueeEnter);
        marqueeTrack.removeEventListener("pointerleave", onMarqueeLeave);
        marqueeViewport?.removeEventListener(
          "pointerdown",
          onMarqueePointerDown,
        );
        window.removeEventListener("pointermove", onWindowPointerMove);
        window.removeEventListener("pointerup", onWindowPointerUp);
        window.removeEventListener("pointercancel", onWindowPointerUp);
      };
    }

    // Lightweight heading-only compositor reveal (scroll progress bar runs natively via CSS scroll-driven animation)
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>("[data-gsap-heading]"),
    );
    if (
      headings.length > 0 &&
      typeof IntersectionObserver !== "undefined" &&
      typeof Element.prototype.animate === "function"
    ) {
      const foldY = window.innerHeight * 0.96;
      const seen = new WeakSet<HTMLElement>();
      const revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target as HTMLElement;
            revealObserver.unobserve(target);
            if (seen.has(target)) continue;
            seen.add(target);
            target.animate(
              [
                { opacity: 0.6, transform: "translate3d(-16px, 0, 0)" },
                { opacity: 1, transform: "translate3d(0, 0, 0)" },
              ],
              {
                duration: 320,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "none",
              },
            );
          }
        },
        { rootMargin: "0px 0px -3% 0px", threshold: 0.01 },
      );

      for (const el of headings) {
        if (el.getBoundingClientRect().top > foldY) {
          revealObserver.observe(el);
        } else {
          seen.add(el);
        }
      }
      removeRevealObserver = () => revealObserver.disconnect();
    }

    return () => {
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("sb-scroll-to", onCustomScroll);
      removeMarqueeListeners?.();
      removeRevealObserver?.();
    };
  }, []);

  return <>{children}</>;
}
