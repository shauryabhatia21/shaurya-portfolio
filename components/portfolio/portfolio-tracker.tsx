"use client";

import * as React from "react";
import type { PortfolioSection } from "@/lib/analytics-types";
import {
  SECTION_DOM_MAP,
  buildTrackPayload,
  captureAndGetAttribution,
  computeScrollDepth,
  extractClickFromDomTarget,
  getOrCreateSessionId,
  getOrCreateVisitorId,
  sendTrackPayload,
  trackClick,
  updateLiveEngagementSnapshot,
} from "@/lib/client-tracker";

const FLUSH_INTERVAL_MS = 15_000;
const SECTION_ORDER: ReadonlyArray<PortfolioSection> = SECTION_DOM_MAP.map(
  (entry) => entry.section,
);

let pageviewSentForSession: string | null = null;

export function PortfolioTracker() {
  React.useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return undefined;
    }

    captureAndGetAttribution();
    const sessionId = getOrCreateSessionId();
    getOrCreateVisitorId();

    const seenSections = new Set<PortfolioSection>();

    let maxScrollDepth = computeScrollDepth(
      window.scrollY,
      window.innerHeight,
      document.documentElement.scrollHeight,
    );
    let accumulatedMs = 0;
    let visibleStartMs: number | null =
      document.visibilityState === "visible" ? Date.now() : null;

    let lastFlushedMs = 0;
    let lastFlushedScroll = -1;
    let lastFlushedSectionsCount = -1;

    const getOrderedSections = (): PortfolioSection[] =>
      SECTION_ORDER.filter((sec) => seenSections.has(sec));

    const getCurrentActiveMs = (): number => {
      if (visibleStartMs !== null && document.visibilityState === "visible") {
        return accumulatedMs + Math.max(0, Date.now() - visibleStartMs);
      }
      return accumulatedMs;
    };

    const syncSnapshot = () => {
      const activeTimeMs = Math.round(getCurrentActiveMs());
      const sectionsViewed = getOrderedSections();
      updateLiveEngagementSnapshot({
        activeTimeMs,
        maxScrollDepth,
        sectionsViewed,
      });
      return { activeTimeMs, maxScrollDepth, sectionsViewed };
    };

    const pauseClock = () => {
      if (visibleStartMs !== null) {
        accumulatedMs += Math.max(0, Date.now() - visibleStartMs);
        visibleStartMs = null;
      }
    };

    const resumeClock = () => {
      if (visibleStartMs === null && document.visibilityState === "visible") {
        visibleStartMs = Date.now();
      }
    };

    const hasEngagementChanged = (snapshot: {
      activeTimeMs: number;
      maxScrollDepth: number;
      sectionsViewed: PortfolioSection[];
    }): boolean => {
      return (
        snapshot.activeTimeMs - lastFlushedMs >= 1000 ||
        snapshot.maxScrollDepth > lastFlushedScroll ||
        snapshot.sectionsViewed.length > lastFlushedSectionsCount
      );
    };

    const flushEngagement = (beacon: boolean, force = false) => {
      const snapshot = syncSnapshot();
      if (!force && !hasEngagementChanged(snapshot)) {
        return;
      }
      lastFlushedMs = snapshot.activeTimeMs;
      lastFlushedScroll = snapshot.maxScrollDepth;
      lastFlushedSectionsCount = snapshot.sectionsViewed.length;

      const payload = buildTrackPayload("engagement", { engagement: snapshot });
      sendTrackPayload(payload, { beacon });
    };

    // Observe portfolio sections cleanly even on 720p laptop viewports
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      const domIdToSection = new Map<string, PortfolioSection>(
        SECTION_DOM_MAP.map((item) => [item.domId, item.section]),
      );

      observer = new IntersectionObserver(
        (entries) => {
          let added = false;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const mapped = domIdToSection.get(entry.target.id);
            if (mapped && !seenSections.has(mapped)) {
              seenSections.add(mapped);
              added = true;
            }
          }
          if (added) {
            syncSnapshot();
          }
        },
        { threshold: 0.05, rootMargin: "0px" },
      );

      for (const { domId } of SECTION_DOM_MAP) {
        const el = document.getElementById(domId);
        if (el) {
          observer.observe(el);
        }
      }
    }

    let scrollThrottleTimer = 0;

    const handleScroll = () => {
      if (scrollThrottleTimer) return;
      scrollThrottleTimer = window.setTimeout(() => {
        scrollThrottleTimer = 0;
        const depth = computeScrollDepth(
          window.scrollY,
          window.innerHeight,
          document.documentElement.scrollHeight,
        );
        if (depth > maxScrollDepth) {
          maxScrollDepth = depth;
          syncSnapshot();
        }
      }, 260);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        pauseClock();
        flushEngagement(true, true);
      } else {
        resumeClock();
      }
    };

    const handlePageHide = () => {
      pauseClock();
      flushEngagement(true, true);
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const click = extractClickFromDomTarget(event.target);
      if (!click) return;
      syncSnapshot();
      trackClick(click);
    };

    // Initial snapshot + pageview
    const initialSnapshot = syncSnapshot();
    if (pageviewSentForSession !== sessionId) {
      pageviewSentForSession = sessionId;
      lastFlushedMs = initialSnapshot.activeTimeMs;
      lastFlushedScroll = initialSnapshot.maxScrollDepth;
      lastFlushedSectionsCount = initialSnapshot.sectionsViewed.length;
      sendTrackPayload(
        buildTrackPayload("pageview", { engagement: initialSnapshot }),
      );
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    document.addEventListener("click", handleDocumentClick, true);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        flushEngagement(false);
      }
    }, FLUSH_INTERVAL_MS);

    return () => {
      if (scrollThrottleTimer) window.clearTimeout(scrollThrottleTimer);
      observer?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      document.removeEventListener("click", handleDocumentClick, true);
      window.clearInterval(intervalId);
    };
  }, []);

  return null;
}
