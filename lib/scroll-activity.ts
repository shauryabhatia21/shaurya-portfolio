/**
 * Passive scroll-activity tracker so background canvas/WebGL animations pause cleanly
 * during active touch/wheel scrolling instead of starving the compositor on mobile.
 */
let lastScrollAt = 0;
let listenersBound = false;
const idleCallbacks = new Set<() => void>();
let settleTimer = 0;

function markScrolling() {
  lastScrollAt = performance.now();
  if (settleTimer) window.clearTimeout(settleTimer);
  settleTimer = window.setTimeout(() => {
    settleTimer = 0;
    const cbs = Array.from(idleCallbacks);
    idleCallbacks.clear();
    for (const cb of cbs) cb();
  }, 140);
}

function ensureListeners() {
  if (listenersBound || typeof window === "undefined") return;
  listenersBound = true;
  window.addEventListener("scroll", markScrolling, { passive: true });
}

export function isScrollBusy(windowMs = 140): boolean {
  if (typeof window === "undefined") return false;
  ensureListeners();
  return performance.now() - lastScrollAt < windowMs;
}

export function onScrollSettled(cb: () => void, idleMs = 200): () => void {
  if (typeof window === "undefined") return () => {};
  ensureListeners();
  let timer = 0;
  const schedule = () => {
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (isScrollBusy(idleMs)) {
        idleCallbacks.add(schedule);
      } else {
        cb();
      }
    }, idleMs);
  };
  schedule();
  return () => {
    if (timer) window.clearTimeout(timer);
    idleCallbacks.delete(schedule);
  };
}
