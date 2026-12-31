"use client";

import * as React from "react";
import { Sparkles, X } from "lucide-react";
import { shouldShowLaptopNotice } from "@/lib/device-notice";

const DISMISS_STORAGE_KEY = "sb-laptop-notice-dismissed";

function readNavigatorMobileFlag(): boolean | undefined {
  const nav = navigator as Navigator & {
    userAgentData?: { mobile?: boolean };
  };
  return nav.userAgentData?.mobile;
}

function CuteLaptopMascot() {
  return (
    <div
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#fff4d8]/25 bg-gradient-to-br from-[#ef5530] to-[#731e17] shadow-inner transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6 md:h-12 md:w-12 md:rounded-2xl"
      aria-hidden="true"
    >
      {/* Floating mini coral-cream sparkle */}
      <span className="animate-badge-float absolute -top-1.5 -right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#fff4d8] text-[#ef5530] shadow md:h-5 md:w-5">
        <Sparkles className="h-2.5 w-2.5 md:h-3 md:w-3" />
      </span>

      <svg
        viewBox="0 0 48 48"
        className="h-7 w-7 md:h-8 md:w-8"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Laptop lid / screen */}
        <rect
          x="9"
          y="10"
          width="30"
          height="20"
          rx="4"
          fill="#120403"
          stroke="#fff4d8"
          strokeWidth="2.2"
        />
        <rect x="12" y="13" width="24" height="14" rx="2" fill="#fff4d8" />
        {/* Cute mascot eyes & rosy cheeks */}
        <g className="animate-mascot-blink">
          <circle cx="19.5" cy="19" r="1.5" fill="#120403" />
          <circle cx="28.5" cy="19" r="1.5" fill="#120403" />
        </g>
        <circle cx="16.5" cy="21" r="1.2" fill="#ef5530" opacity="0.65" className="origin-center transition-transform duration-200 group-hover:scale-125 group-hover:opacity-100" />
        <circle cx="31.5" cy="21" r="1.2" fill="#ef5530" opacity="0.65" className="origin-center transition-transform duration-200 group-hover:scale-125 group-hover:opacity-100" />
        <path
          d="M21.5 22.2C22.4 23.4 25.6 23.4 26.5 22.2"
          stroke="#731e17"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Laptop base */}
        <path
          d="M5 32.5C5 31.4 5.9 30.5 7 30.5H41C42.1 30.5 43 31.4 43 32.5V33.5C43 35.2 41.7 36.5 40 36.5H8C6.3 36.5 5 35.2 5 33.5V32.5Z"
          fill="#fcecd3"
          stroke="#120403"
          strokeWidth="1.6"
        />
        <rect x="19" y="32" width="10" height="1.6" rx="0.8" fill="#ef5530" />
      </svg>
    </div>
  );
}

export function LaptopExperienceNotice() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1";
    } catch {
      dismissed = false;
    }
    if (dismissed) return undefined;

    const evaluate = () => {
      try {
        if (window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1") {
          setVisible(false);
          return false;
        }
      } catch {
        // Ignore restricted storage
      }
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const fine = window.matchMedia("(any-pointer: fine)").matches;
      return shouldShowLaptopNotice({
        innerWidth: window.innerWidth,
        isCoarsePrimary: coarse,
        hasFinePointer: fine,
        userAgent: navigator.userAgent,
        isMobileUaData: readNavigatorMobileFlag(),
      });
    };

    const showTimer = window.setTimeout(() => {
      if (evaluate()) setVisible(true);
    }, 900);

    const onResize = () => {
      if (!evaluate()) setVisible(false);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.clearTimeout(showTimer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const dismiss = React.useCallback(() => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore restricted storage
    }
  }, []);

  React.useEffect(() => {
    if (!visible) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 md:bottom-4 md:px-6"
      role="region"
      aria-label="Laptop viewing tip"
    >
      <div className="group animate-ui-rise pointer-events-auto relative w-full max-w-[440px] overflow-hidden rounded-[20px] border-2 border-[#ef5530] bg-[#120403]/95 px-3 py-2.5 text-[#fff4d8] shadow-[6px_8px_0px_#731e17] md:max-w-[660px] md:rounded-[22px] md:px-4 md:py-3">
        {/* Subtle warm AURELLO ambient glow via zero-blur radial gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(239,85,48,0.28)_0%,transparent_70%)]"
        />

        <div className="relative flex items-center gap-2.5 md:gap-3.5">
          <CuteLaptopMascot />

          <div className="min-w-0 flex-1 pr-2">
            <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
              <span className="badge-glint inline-flex items-center gap-1 rounded-full bg-[#ef5530] px-2 py-0.5 font-[family-name:var(--font-display)] text-[9px] font-bold uppercase tracking-[0.08em] text-[#fff4d8] md:px-2.5 md:text-[10px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#fff4d8] animate-pulse motion-reduce:animate-none" />
                <span>Laptop Tip</span>
              </span>
              <span className="font-script-accent text-base leading-none font-bold text-[#e5a97c] md:text-lg">
                tiny note for you ~
              </span>
            </div>

            <p className="mt-0.5 font-[family-name:var(--font-display)] text-xs font-bold leading-snug tracking-tight text-[#fff4d8] md:text-[16px]">
              Use a laptop for an even better experience ✨
            </p>

            <p className="mt-0.5 text-[10px] leading-snug text-[#fcecd3]/80 md:text-xs">
              Everything works smoothly here too — open on a laptop anytime for 3D hover tilt &amp; shader cursor effects.
            </p>
          </div>

          {/* Quick action + Prominent X ("cut") button */}
          <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
            <button
              type="button"
              onClick={dismiss}
              className="animate-tap-ring card-hover-sweep hidden items-center gap-1.5 rounded-full border border-[#fff4d8]/25 bg-[#fff4d8] px-3.5 py-1.5 font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.05em] text-[#120403] transition hover:bg-[#ef5530] hover:text-[#fff4d8] active:scale-95 md:inline-flex cursor-pointer"
            >
              <span>Got it</span>
            </button>

            <button
              type="button"
              onClick={dismiss}
              aria-label="Close laptop notice"
              title="Close"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] text-[#fff4d8] shadow transition-all duration-200 hover:scale-105 hover:rotate-90 hover:border-[#fff4d8] hover:bg-[#ef5530] active:scale-90 md:h-9 md:w-9 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
