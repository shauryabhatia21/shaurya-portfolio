"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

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

    // 1. Lenis inertial smooth scroll synced to GSAP ticker & ScrollTrigger
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Unified smooth navigation for both anchors and TopDock buttons
    const scrollToSelector = (href: string) => {
      const dest = document.querySelector(href);
      if (!dest) return;
      lenis.scrollTo(dest as HTMLElement, { offset: -64 });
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

    // 2. GSAP ScrollTrigger choreography inside cleanup-safe context
    const ctx = gsap.context(() => {
      // Split-character kinetic wave on Hero display wordmark
      const chars = gsap.utils.toArray<HTMLElement>("[data-gsap-char]");
      if (chars.length > 0) {
        gsap.fromTo(
          chars,
          { yPercent: 110, skewY: 6, opacity: 0 },
          {
            yPercent: 0,
            skewY: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.026,
            ease: "power4.out",
            clearProps: "transform",
          },
        );
      }

      // Subtle continuous breathing float on Hero 3D stage
      const heroFloat = document.querySelector<HTMLElement>(
        "[data-gsap-hero-float]",
      );
      if (heroFloat) {
        gsap.to(heroFloat, {
          y: -8,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      // Scroll-velocity-reactive horizontal logo marquee (Photo 3 replacement)
      const marqueeTrack = document.querySelector<HTMLElement>(
        "[data-gsap-marquee]",
      );
      let marqueeTween: gsap.core.Tween | null = null;
      let marqueeHovered = false;
      const onMarqueeEnter = () => {
        marqueeHovered = true;
        marqueeTween?.pause();
      };
      const onMarqueeLeave = () => {
        marqueeHovered = false;
        marqueeTween?.resume();
      };

      if (marqueeTrack) {
        marqueeTween = gsap.to(marqueeTrack, {
          xPercent: -50,
          duration: 28,
          ease: "none",
          repeat: -1,
        });
        marqueeTrack.addEventListener("pointerenter", onMarqueeEnter);
        marqueeTrack.addEventListener("pointerleave", onMarqueeLeave);

        const velocityClamp = gsap.utils.clamp(-4.5, 4.5);
        ScrollTrigger.create({
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            if (marqueeHovered || !marqueeTween) return;
            const boost = velocityClamp(self.getVelocity() / 420);
            const targetScale = boost >= 0 ? 1 + boost : -1 + boost;
            gsap.to(marqueeTween, {
              timeScale: targetScale,
              duration: 0.35,
              overwrite: true,
              onComplete: () => {
                if (!marqueeHovered && marqueeTween) {
                  gsap.to(marqueeTween, {
                    timeScale: 1,
                    duration: 0.9,
                    ease: "power2.out",
                  });
                }
              },
            });
          },
        });
      }

      // Scrubbed scroll rotation on About burgundy ring & Milestones coral X
      gsap.utils.toArray<HTMLElement>("[data-gsap-spin]").forEach((el) => {
        const deg = Number(el.dataset.gsapSpin || 45);
        gsap.fromTo(
          el,
          { rotation: -deg * 0.5 },
          {
            rotation: deg,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("section") ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.1,
            },
          },
        );
      });

      // Opposing horizontal scrubbed drift on giant ARCA headlines
      gsap.utils.toArray<HTMLElement>("[data-gsap-drift]").forEach((el) => {
        const amount = Number(el.dataset.gsapDrift || 24);
        gsap.fromTo(
          el,
          { x: -amount },
          {
            x: amount,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("section") ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      });

      // Scroll progress hairline at viewport top
      const progressBar = document.querySelector<HTMLElement>(
        "[data-gsap-scroll-progress]",
      );
      if (progressBar) {
        gsap.fromTo(
          progressBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.25,
            },
          },
        );
      }

      // Cascading ScrollTrigger.batch entrance on cards (safe y offset, triggers on scroll either way)
      const batchTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-pop]");
      if (batchTargets.length > 0) {
        const belowFold = batchTargets.filter(
          (el) => el.getBoundingClientRect().top > window.innerHeight * 0.96,
        );
        if (belowFold.length > 0) {
          gsap.set(belowFold, { y: 12, scale: 0.98, opacity: 0.92 });
        }
        const revealBatch = (batch: Element[]) => {
          gsap.to(batch, {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.42,
            stagger: 0.04,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        };
        ScrollTrigger.batch(batchTargets, {
          start: "top 98%",
          once: true,
          onEnter: revealBatch,
          onEnterBack: revealBatch,
        });
      }

      // Ambient orbital breath on elements marked data-gsap-pulse
      gsap.utils.toArray<HTMLElement>("[data-gsap-pulse]").forEach((el, i) => {
        gsap.to(el, {
          scale: 1.07,
          opacity: 0.95,
          duration: 2.6 + (i % 3) * 0.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      // Store cleanup listeners for marquee
      return () => {
        if (marqueeTrack) {
          marqueeTrack.removeEventListener("pointerenter", onMarqueeEnter);
          marqueeTrack.removeEventListener("pointerleave", onMarqueeLeave);
        }
      };
    });

    return () => {
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("sb-scroll-to", onCustomScroll);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
