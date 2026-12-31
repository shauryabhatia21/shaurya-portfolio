"use client";

import * as React from "react";
import { trackClick } from "./client-tracker";

export interface ClickOrigin {
  x: number;
  y: number;
}

const LIKES_STORAGE_KEY = "sb-liked-projects-v1";
const LIKES_SYNC_EVENT = "sb-likes-changed";

/**
 * Extracts viewport coordinates of a pointer click or focused trigger center
 * so origin-aware menus/modals expand directly from the user's tap point.
 */
export function getClickOrigin(
  event?: React.SyntheticEvent<HTMLElement> | MouseEvent | null,
): ClickOrigin | undefined {
  if (!event || typeof window === "undefined") return undefined;
  const native = "nativeEvent" in event ? event.nativeEvent : event;
  if (
    native instanceof MouseEvent &&
    native.clientX > 0 &&
    native.clientY > 0 &&
    native.detail > 0
  ) {
    return { x: native.clientX, y: native.clientY };
  }
  const currentTarget =
    "currentTarget" in event && event.currentTarget instanceof HTMLElement
      ? event.currentTarget
      : null;
  if (!currentTarget) return undefined;
  const rect = currentTarget.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

/**
 * Converts a viewport trigger point into an initial relative offset from screen center
 * clamped safely so origin-aware modals always launch visibly within the viewport.
 */
export function computeModalOriginOffset(origin?: ClickOrigin): {
  x: number;
  y: number;
} {
  if (!origin || typeof window === "undefined") {
    return { x: 0, y: 18 };
  }
  const dx = origin.x - window.innerWidth / 2;
  const dy = origin.y - window.innerHeight / 2;
  return {
    x: Math.max(-window.innerWidth * 0.42, Math.min(window.innerWidth * 0.42, dx * 0.8)),
    y: Math.max(-window.innerHeight * 0.42, Math.min(window.innerHeight * 0.42, dy * 0.8)),
  };
}

/**
 * Updates CSS custom properties (--gx, --gy) and data-glare on a card element
 * for GPU-friendly radial specular glare on fine pointers (skipped on touch).
 */
export function handleSpotlightMove(e: React.PointerEvent<HTMLElement>): void {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const gx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
  const gy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
  el.style.setProperty("--gx", `${gx.toFixed(1)}%`);
  el.style.setProperty("--gy", `${gy.toFixed(1)}%`);
  el.dataset.glare = "1";
}

export function handleSpotlightLeave(e: React.PointerEvent<HTMLElement>): void {
  e.currentTarget.dataset.glare = "0";
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  return reduced;
}

function readStoredLikes(): string[] {
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function useProjectLike(
  projectId: string,
  targetLabel: string,
  section = "Projects",
): [boolean, () => boolean] {
  const [liked, setLiked] = React.useState(false);

  React.useEffect(() => {
    const sync = () => setLiked(readStoredLikes().includes(projectId));
    sync();
    window.addEventListener(LIKES_SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LIKES_SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [projectId]);

  const toggle = React.useCallback(() => {
    const current = readStoredLikes();
    const exists = current.includes(projectId);
    const next = exists
      ? current.filter((id) => id !== projectId)
      : [...current, projectId];
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore restricted storage
    }
    const nowLiked = !exists;
    setLiked(nowLiked);
    window.dispatchEvent(new Event(LIKES_SYNC_EVENT));
    if (nowLiked) {
      trackClick({
        eventName: "project_like",
        targetLabel,
        section,
        metadata: { projectId },
      });
    }
    return nowLiked;
  }, [projectId, targetLabel, section]);

  return [liked, toggle];
}
