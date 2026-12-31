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

    // Use hardware native inertial touch scrolling on phones/tablets; keep silky Lenis wheel smoothing on desktop
    const hasFinePointer = window.matchMedia("(any-pointer: fine)").matches;
    const isCoarsePointer = !hasFinePointer || window.matchMedia("(pointer: coarse)").matches;
    const lenis = isCoarsePointer
      ? null
      : new Lenis({
          lerp: 0.14,
          smoothWheel: true,
        });

    let tick: ((time: number) => void) | null = null;
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
    } else {
      gsap.ticker.lagSmoothing(500, 33);
    }

    // Unified smooth navigation for both anchors and TopDock buttons
    const scrollToSelector = (href: string) => {
      const dest = document.querySelector<HTMLElement>(href);
      if (!dest) return;
      if (lenis) {
        lenis.scrollTo(dest, { offset: -64 });
      } else {
        const top = Math.max(
          0,
          dest.getBoundingClientRect().top + window.scrollY - 64,
        );
        window.scrollTo({ top, behavior: "smooth" });
      }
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
    let removeMarqueeListeners: (() => void) | undefined;
    let removeSafetyScrollListener: (() => void) | undefined;
    const ctx = gsap.context(() => {
      // Split-character kinetic rise on Hero display wordmark
      const chars = gsap.utils.toArray<HTMLElement>("[data-gsap-char]");
      if (chars.length > 0) {
        gsap.fromTo(
          chars,
          { yPercent: 68, skewY: 4, rotateZ: 1.8, opacity: 0.25 },
          {
            yPercent: 0,
            skewY: 0,
            rotateZ: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.02,
            ease: "power4.out",
            clearProps: "transform,opacity",
          },
        );
      }

      // Hero interactive controls cascade (stats card, 3D carousel stage, CTA pills)
      const heroPops = gsap.utils.toArray<HTMLElement>("[data-gsap-hero-pop]");
      if (heroPops.length > 0) {
        gsap.fromTo(
          heroPops,
          { y: 26, scale: 0.94, opacity: 0.28 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.6,
            stagger: 0.075,
            delay: 0.06,
            ease: "back.out(1.25)",
            clearProps: "transform,opacity",
          },
        );
      }

      // Scroll-velocity-reactive + axis-locked pointer-draggable horizontal Tech Logo Marquee
      const marqueeTrack = document.querySelector<HTMLElement>(
        "[data-gsap-marquee]",
      );
      const marqueeViewport = marqueeTrack?.parentElement ?? null;
      let marqueeTween: gsap.core.Tween | null = null;
      let marqueeHovered = false;
      let marqueeDragging = false;
      let marqueeAxis: "pending" | "x" | "y" | null = null;
      let marqueePointerType = "mouse";
      let marqueeInView = true;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragStartProgress = 0;
      let dragMoved = false;

      const onMarqueeEnter = () => {
        if (marqueePointerType !== "mouse") return;
        marqueeHovered = true;
        marqueeTween?.pause();
      };
      const onMarqueeLeave = () => {
        marqueeHovered = false;
        if (!marqueeDragging && marqueeInView) marqueeTween?.resume();
      };

      const stopClickOnce = (ev: MouseEvent) => {
        ev.preventDefault();
        ev.stopPropagation();
      };

      const onMarqueePointerDown = (e: PointerEvent) => {
        if (!marqueeTrack || !marqueeTween) return;
        if (e.button !== 0 && e.pointerType === "mouse") return;
        marqueeDragging = true;
        marqueeAxis = "pending";
        marqueePointerType = e.pointerType;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragStartProgress = marqueeTween.progress();
        if (e.pointerType === "mouse") marqueeTween.pause();
      };

      const onWindowPointerMove = (e: PointerEvent) => {
        if (!marqueeDragging || !marqueeTrack || !marqueeTween) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (marqueeAxis === "pending") {
          if (Math.hypot(dx, dy) < 8) return;
          if (marqueePointerType !== "mouse" && Math.abs(dy) > Math.abs(dx) * 1.1) {
            marqueeDragging = false;
            marqueeAxis = "y";
            if (!marqueeHovered && marqueeInView) marqueeTween.resume();
            return;
          }
          marqueeAxis = "x";
          marqueeTween.pause();
        }
        if (marqueeAxis !== "x") return;
        if (Math.abs(dx) > 6) dragMoved = true;
        const halfWidth = Math.max(240, marqueeTrack.scrollWidth / 2);
        marqueeTween.progress(
          gsap.utils.wrap(0, 1, dragStartProgress - dx / halfWidth),
        );
      };

      const onWindowPointerUp = () => {
        if (!marqueeDragging) return;
        marqueeDragging = false;
        marqueeAxis = null;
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
        if (!marqueeHovered && marqueeInView) marqueeTween?.resume();
      };

      if (marqueeTrack) {
        marqueeTween = gsap.to(marqueeTrack, {
          xPercent: -50,
          duration: 28,
          ease: "none",
          repeat: -1,
        });

        let marqueeObserver: IntersectionObserver | null = null;
        if (typeof IntersectionObserver !== "undefined" && marqueeViewport) {
          marqueeObserver = new IntersectionObserver(
            ([entry]) => {
              marqueeInView = Boolean(entry?.isIntersecting);
              if (marqueeInView && !marqueeHovered && !marqueeDragging) {
                marqueeTween?.resume();
              } else {
                marqueeTween?.pause();
              }
            },
            { rootMargin: "140px 0px" },
          );
          marqueeObserver.observe(marqueeViewport);
        }

        marqueeTrack.addEventListener("pointerenter", onMarqueeEnter);
        marqueeTrack.addEventListener("pointerleave", onMarqueeLeave);
        marqueeViewport?.addEventListener("pointerdown", onMarqueePointerDown);
        window.addEventListener("pointermove", onWindowPointerMove);
        window.addEventListener("pointerup", onWindowPointerUp);
        window.addEventListener("pointercancel", onWindowPointerUp);

        if (!isCoarsePointer) {
          const velocityClamp = gsap.utils.clamp(-4.5, 4.5);
          ScrollTrigger.create({
            trigger: marqueeViewport ?? document.body,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              if (!marqueeInView || marqueeHovered || marqueeDragging || !marqueeTween) return;
              const boost = velocityClamp(self.getVelocity() / 420);
              const targetScale = boost >= 0 ? 1 + boost : -1 + boost;
              gsap.to(marqueeTween, {
                timeScale: targetScale,
                duration: 0.3,
                overwrite: true,
                onComplete: () => {
                  if (marqueeInView && !marqueeHovered && !marqueeDragging && marqueeTween) {
                    gsap.to(marqueeTween, {
                      timeScale: 1,
                      duration: 0.85,
                      ease: "power2.out",
                    });
                  }
                },
              });
            },
          });
        }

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

      // Scroll progress hairline at viewport top & circular navbar avatar halo ring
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
              scrub: isCoarsePointer ? true : 0.2,
            },
          },
        );
      }

      const avatarRing = document.querySelector<SVGGeometryElement>(
        "[data-gsap-avatar-ring]",
      );
      if (avatarRing) {
        const ringLen = avatarRing.getTotalLength?.() || 107;
        gsap.set(avatarRing, {
          strokeDasharray: ringLen,
          strokeDashoffset: ringLen,
        });
        gsap.to(avatarRing, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: isCoarsePointer ? true : 0.25,
          },
        });
      }

      // Hero divider hairlines & subtitle accent border draw smoothly after initial stat reveal
      const heroLines = gsap.utils.toArray<HTMLElement>("[data-gsap-hero-line]");
      if (heroLines.length > 0) {
        gsap.fromTo(
          heroLines,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.55,
            stagger: 0.09,
            delay: 0.22,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      }

      const heroVLines = gsap.utils.toArray<HTMLElement>("[data-gsap-hero-vline]");
      if (heroVLines.length > 0) {
        gsap.fromTo(
          heroVLines,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 0.55,
            delay: 0.18,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      }

      // Kinetic ScrollTrigger choreography across cards, section headings & pill clusters
      // Elements below the initial viewport start hidden/offset and animate ONLY as scrolled into view.
      const isBelowInitialViewport = (el: HTMLElement) =>
        el.getBoundingClientRect().top > window.innerHeight * 0.92;

      const batchTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-pop]");
      const headingTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-heading]");
      const pillTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-pill]");
      const lineTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-line]");
      const scriptTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-script]");
      const badgeTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-badge]");
      const clipTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-clip]");
      const listItemTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-list] > li");
      const milestoneNumTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-milestone-num]");
      const strokeTargets = gsap.utils.toArray<SVGGeometryElement>("[data-gsap-stroke]");
      const scrubSpinTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-scrub-spin]");
      const scrubWordmarkTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-scrub-y]");
      const scrubXTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-scrub-x]");
      const scrubScaleTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-scrub-scale]");
      const backdropTargets = gsap.utils.toArray<HTMLElement>("[data-gsap-backdrop]");

      if (!isCoarsePointer) {
        for (const bgEl of backdropTargets) {
          gsap.fromTo(
            bgEl,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: bgEl.closest("section, footer") ?? bgEl,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );
        }

        for (const el of scrubXTargets) {
          gsap.fromTo(
            el,
            { x: -12 },
            {
              x: 12,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section, footer") ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.55,
              },
            },
          );
        }

        for (const el of scrubScaleTargets) {
          gsap.fromTo(
            el,
            { scale: 0.94, opacity: 0.72 },
            {
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("footer, section") ?? el,
                start: "top bottom",
                end: "center 72%",
                scrub: 0.5,
              },
            },
          );
        }
      }

      // SVG stroke path drawing on geometric rings / crosses when scrolled into view
      for (const pathEl of strokeTargets) {
        const totalLen = pathEl.getTotalLength?.() || 440;
        gsap.set(pathEl, {
          strokeDasharray: totalLen,
          strokeDashoffset: totalLen,
        });
        gsap.to(pathEl, {
          strokeDashoffset: 0,
          duration: isCoarsePointer ? 0.85 : 1.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: pathEl.closest("section") ?? pathEl,
            start: isCoarsePointer ? "top 86%" : "top 78%",
            once: true,
          },
        });
      }

      // Scroll-scrubbed subtle rotation on geometric section accents (moves ONLY while scrolling)
      for (const svgEl of scrubSpinTargets) {
        gsap.fromTo(
          svgEl,
          { rotate: -22 },
          {
            rotate: 38,
            ease: "none",
            scrollTrigger: {
              trigger: svgEl.closest("section") ?? svgEl,
              start: "top bottom",
              end: "bottom top",
              scrub: isCoarsePointer ? 0.35 : 0.7,
            },
          },
        );
      }

      for (const el of scrubWordmarkTargets) {
        gsap.fromTo(
          el,
          { yPercent: 18 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("footer") ?? el,
              start: "top bottom",
              end: "bottom bottom",
              scrub: isCoarsePointer ? 0.3 : 0.55,
            },
          },
        );
      }

      // Split already-passed off-screen items from currently visible viewport items so fast jumps never stall
      const animateRevealSet = (
        elements: HTMLElement[],
        duration: number,
        staggerEach: number,
      ) => {
        if (elements.length === 0) return;
        const past: HTMLElement[] = [];
        const visible: HTMLElement[] = [];
        for (const el of elements) {
          if (el.getBoundingClientRect().bottom < 0) past.push(el);
          else visible.push(el);
        }
        if (past.length > 0) {
          gsap.set(past, {
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            skewX: 0,
            opacity: 1,
            overwrite: "auto",
            clearProps: "transform,opacity",
          });
        }
        if (visible.length > 0) {
          const maxTotalStagger = Math.min(0.32, Math.max(0, visible.length - 1) * staggerEach);
          gsap.to(visible, {
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            skewX: 0,
            opacity: 1,
            duration,
            stagger: maxTotalStagger > 0 ? { amount: maxTotalStagger } : 0,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform,opacity",
          });
        }
      };

      if (batchTargets.length > 0) {
        const belowFold = batchTargets.filter(isBelowInitialViewport);
        if (belowFold.length > 0) {
          gsap.set(belowFold, {
            y: isCoarsePointer ? 26 : 42,
            scale: isCoarsePointer ? 0.95 : 0.92,
            rotate: isCoarsePointer ? 0 : (i) => (i % 2 === 0 ? -1.4 : 1.4),
            opacity: 0,
          });
        }
        const revealBatch = (batch: Element[]) => {
          animateRevealSet(
            batch as HTMLElement[],
            isCoarsePointer ? 0.44 : 0.6,
            isCoarsePointer ? 0.05 : 0.075,
          );
        };
        ScrollTrigger.batch(batchTargets, {
          start: isCoarsePointer ? "top 92%" : "top 87%",
          interval: 0.08,
          once: true,
          onEnter: revealBatch,
          onEnterBack: revealBatch,
        });
      }

      if (headingTargets.length > 0) {
        const belowHeadings = headingTargets.filter(isBelowInitialViewport);
        if (belowHeadings.length > 0) {
          gsap.set(belowHeadings, {
            x: isCoarsePointer ? -18 : -36,
            y: 12,
            skewX: isCoarsePointer ? 0 : 2.6,
            opacity: 0,
          });
        }
        const revealHeadings = (batch: Element[]) => {
          animateRevealSet(
            batch as HTMLElement[],
            isCoarsePointer ? 0.45 : 0.6,
            0.06,
          );
        };
        ScrollTrigger.batch(headingTargets, {
          start: isCoarsePointer ? "top 93%" : "top 88%",
          interval: 0.06,
          once: true,
          onEnter: revealHeadings,
          onEnterBack: revealHeadings,
        });
      }

      if (pillTargets.length > 0) {
        const belowPills = pillTargets.filter(isBelowInitialViewport);
        if (belowPills.length > 0) {
          gsap.set(belowPills, { y: 16, scale: 0.9, opacity: 0 });
        }
        const revealPills = (batch: Element[]) => {
          animateRevealSet(batch as HTMLElement[], 0.42, 0.04);
        };
        ScrollTrigger.batch(pillTargets, {
          start: isCoarsePointer ? "top 93%" : "top 89%",
          interval: 0.05,
          once: true,
          onEnter: revealPills,
          onEnterBack: revealPills,
        });
      }

      if (lineTargets.length > 0) {
        const belowLines = lineTargets.filter(isBelowInitialViewport);
        if (belowLines.length > 0) {
          gsap.set(belowLines, { scaleX: 0, transformOrigin: "left center" });
        }
        const revealLines = (batch: Element[]) => {
          gsap.to(batch, {
            scaleX: 1,
            duration: 0.65,
            stagger: 0.06,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform",
          });
        };
        ScrollTrigger.batch(lineTargets, {
          start: isCoarsePointer ? "top 93%" : "top 89%",
          once: true,
          onEnter: revealLines,
          onEnterBack: revealLines,
        });
      }

      if (scriptTargets.length > 0) {
        const belowScripts = scriptTargets.filter(isBelowInitialViewport);
        if (belowScripts.length > 0) {
          gsap.set(belowScripts, { rotate: -14, scale: 0.78, opacity: 0 });
        }
        const revealScripts = (batch: Element[]) => {
          gsap.to(batch, {
            rotate: 0,
            scale: 1,
            opacity: 1,
            duration: 0.55,
            ease: "back.out(1.6)",
            overwrite: "auto",
            clearProps: "transform,opacity",
          });
        };
        ScrollTrigger.batch(scriptTargets, {
          start: isCoarsePointer ? "top 92%" : "top 87%",
          once: true,
          onEnter: revealScripts,
          onEnterBack: revealScripts,
        });
      }

      if (badgeTargets.length > 0) {
        const belowBadges = badgeTargets.filter(isBelowInitialViewport);
        if (belowBadges.length > 0) {
          gsap.set(belowBadges, { x: isCoarsePointer ? 12 : 22, scale: 0.9, opacity: 0 });
        }
        const revealBadges = (batch: Element[]) => {
          animateRevealSet(batch as HTMLElement[], 0.45, 0.05);
        };
        ScrollTrigger.batch(badgeTargets, {
          start: isCoarsePointer ? "top 93%" : "top 89%",
          once: true,
          onEnter: revealBadges,
          onEnterBack: revealBadges,
        });
      }

      if (clipTargets.length > 0) {
        const belowClips = clipTargets.filter(isBelowInitialViewport);
        if (belowClips.length > 0) {
          gsap.set(belowClips, {
            clipPath: "inset(0 0 100% 0)",
            y: 10,
            opacity: 0,
          });
        }
        const revealClips = (batch: Element[]) => {
          gsap.to(batch, {
            clipPath: "inset(0 0 0% 0)",
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "clipPath,transform,opacity",
          });
        };
        ScrollTrigger.batch(clipTargets, {
          start: isCoarsePointer ? "top 93%" : "top 89%",
          once: true,
          onEnter: revealClips,
          onEnterBack: revealClips,
        });
      }

      if (listItemTargets.length > 0) {
        const belowList = listItemTargets.filter(isBelowInitialViewport);
        if (belowList.length > 0) {
          gsap.set(belowList, { x: isCoarsePointer ? -8 : -14, opacity: 0 });
        }
        const revealList = (batch: Element[]) => {
          animateRevealSet(batch as HTMLElement[], 0.4, 0.045);
        };
        ScrollTrigger.batch(listItemTargets, {
          start: isCoarsePointer ? "top 94%" : "top 90%",
          interval: 0.04,
          once: true,
          onEnter: revealList,
          onEnterBack: revealList,
        });
      }

      if (milestoneNumTargets.length > 0) {
        const belowNums = milestoneNumTargets.filter(isBelowInitialViewport);
        if (belowNums.length > 0) {
          gsap.set(belowNums, { scale: 0.6, opacity: 0 });
        }
        const revealNums = (batch: Element[]) => {
          gsap.to(batch, {
            scale: 1,
            opacity: 1,
            duration: 0.48,
            stagger: 0.08,
            ease: "back.out(1.8)",
            overwrite: "auto",
            clearProps: "transform,opacity",
          });
        };
        ScrollTrigger.batch(milestoneNumTargets, {
          start: isCoarsePointer ? "top 93%" : "top 88%",
          once: true,
          onEnter: revealNums,
          onEnterBack: revealNums,
        });
      }

      // Reveal newly filtered/mounted directory cards cleanly
      const onRefreshDirectory = () => {
        ScrollTrigger.refresh();
      };
      window.addEventListener("sb-refresh-scroll", onRefreshDirectory);

      // Reveal any item inside viewport (or when near page bottom) on fast scrollbar drags / anchor jumps,
      // while leaving below-the-fold items hidden until scrolled into view.
      let revealSweepRaf = 0;
      const sweepVisibleReveals = () => {
        revealSweepRaf = 0;
        const allRevealEls = [
          ...gsap.utils.toArray<HTMLElement>("[data-gsap-pop]"),
          ...gsap.utils.toArray<HTMLElement>("[data-gsap-heading]"),
          ...gsap.utils.toArray<HTMLElement>("[data-gsap-pill]"),
          ...gsap.utils.toArray<HTMLElement>("[data-gsap-script]"),
          ...gsap.utils.toArray<HTMLElement>("[data-gsap-badge]"),
          ...gsap.utils.toArray<HTMLElement>("[data-gsap-list] > li"),
          ...gsap.utils.toArray<HTMLElement>("[data-gsap-milestone-num]"),
        ];
        const nearBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40;
        const limitY = window.innerHeight * 0.9;
        const toReveal = allRevealEls.filter((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top > limitY && !nearBottom) {
            return false;
          }
          return Number.parseFloat(getComputedStyle(el).opacity || "1") < 0.99;
        });
        animateRevealSet(toReveal, 0.48, 0.05);

        const unrevealedClips = gsap.utils
          .toArray<HTMLElement>("[data-gsap-clip]")
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return (rect.top <= limitY || nearBottom) && Number.parseFloat(getComputedStyle(el).opacity || "1") < 0.99;
          });
        if (unrevealedClips.length > 0) {
          gsap.to(unrevealedClips, {
            clipPath: "inset(0 0 0% 0)",
            y: 0,
            opacity: 1,
            duration: 0.45,
            overwrite: "auto",
            clearProps: "clipPath,transform,opacity",
          });
        }

        const unscaledLines = gsap.utils
          .toArray<HTMLElement>("[data-gsap-line]")
          .filter((el) => el.getBoundingClientRect().top <= limitY || nearBottom);
        if (unscaledLines.length > 0) {
          gsap.to(unscaledLines, {
            scaleX: 1,
            duration: 0.45,
            overwrite: "auto",
            clearProps: "transform",
          });
        }
      };
      const onSafetyScroll = () => {
        if (!revealSweepRaf) revealSweepRaf = window.requestAnimationFrame(sweepVisibleReveals);
      };
      window.addEventListener("scroll", onSafetyScroll, { passive: true });
      removeSafetyScrollListener = () => {
        if (revealSweepRaf) window.cancelAnimationFrame(revealSweepRaf);
        window.removeEventListener("scroll", onSafetyScroll);
        window.removeEventListener("sb-refresh-scroll", onRefreshDirectory);
      };
    });

    return () => {
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("sb-scroll-to", onCustomScroll);
      removeMarqueeListeners?.();
      removeSafetyScrollListener?.();
      ctx.revert();
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);

  return <>{children}</>;
}
