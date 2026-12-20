// Lightweight shared scroll-activity tracker (single passive listener) so
// Canvas/WebGL loops and heavy dynamic mounts pause during active scroll and resume once settled.

let lastScrollMs = 0;
let idleTimer = 0;
let listening = false;
const idleCallbacks = new Set<{ cb: () => void; minIdleMs: number }>();

function scheduleDispatch(minDelay: number) {
  if (idleTimer) window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    idleTimer = 0;
    const elapsed = performance.now() - lastScrollMs;
    let nextDelay = Infinity;
    for (const item of Array.from(idleCallbacks)) {
      if (elapsed >= item.minIdleMs) {
        idleCallbacks.delete(item);
        item.cb();
      } else {
        nextDelay = Math.min(nextDelay, item.minIdleMs - elapsed);
      }
    }
    if (nextDelay < Infinity) {
      scheduleDispatch(Math.max(16, Math.ceil(nextDelay)));
    }
  }, minDelay);
}

function ensureListener() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  const onScroll = () => {
    lastScrollMs = performance.now();
    if (idleCallbacks.size > 0) {
      let minWait = Infinity;
      for (const item of idleCallbacks) {
        if (item.minIdleMs < minWait) minWait = item.minIdleMs;
      }
      if (minWait < Infinity) scheduleDispatch(minWait + 10);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
}

export function isScrollBusy(busyWindowMs = 140): boolean {
  ensureListener();
  return lastScrollMs > 0 && performance.now() - lastScrollMs < busyWindowMs;
}

export function onScrollSettled(cb: () => void, minIdleMs = 160): () => void {
  ensureListener();
  const elapsed = lastScrollMs === 0 ? Infinity : performance.now() - lastScrollMs;
  if (elapsed >= minIdleMs) {
    const t = window.setTimeout(cb, 0);
    return () => window.clearTimeout(t);
  }
  const entry = { cb, minIdleMs };
  idleCallbacks.add(entry);
  scheduleDispatch(Math.max(16, Math.ceil(minIdleMs - elapsed + 10)));
  return () => idleCallbacks.delete(entry);
}
