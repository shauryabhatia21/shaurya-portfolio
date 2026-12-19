"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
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
    <motion.div
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#fff4d8]/25 bg-gradient-to-br from-[#ef5530] to-[#731e17] shadow-inner md:h-14 md:w-14"
      aria-hidden="true"
    >
      {/* Floating mini coral-cream sparkle */}
      <motion.span
        animate={{ scale: [0.9, 1.2, 0.9], opacity: [0.75, 1, 0.75], rotate: [0, 12, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-1.5 -right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#fff4d8] text-[#ef5530] shadow"
      >
        <Sparkles className="h-3 w-3" />
      </motion.span>

      <svg
        viewBox="0 0 48 48"
        className="h-8 w-8 md:h-9 md:w-9"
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
        {/* Cute blinking eyes & rosy cheeks */}
        <motion.g
          animate={{ scaleY: [1, 1, 0.15, 1] }}
          transition={{
            duration: 3.8,
            repeat: Infinity,
            times: [0, 0.88, 0.93, 1],
          }}
          style={{ transformOrigin: "24px 19px" }}
        >
          <circle cx="19.5" cy="19" r="1.5" fill="#120403" />
          <circle cx="28.5" cy="19" r="1.5" fill="#120403" />
        </motion.g>
        <circle cx="16.5" cy="21" r="1.2" fill="#ef5530" opacity="0.65" />
        <circle cx="31.5" cy="21" r="1.2" fill="#ef5530" opacity="0.65" />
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
    </motion.div>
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

  return (
    <AnimatePresence>
      {visible ? (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 md:bottom-6 md:px-6"
          role="region"
          aria-label="Laptop viewing tip"
        >
          <motion.div
            key="laptop-experience-notice"
            initial={{ opacity: 0, y: 34, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 18,
              scale: 0.95,
              transition: { duration: 0.2, ease: "easeOut" },
            }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="pointer-events-auto relative w-full max-w-[440px] overflow-hidden rounded-[22px] border-2 border-[#ef5530] bg-[#120403] p-3.5 text-[#fff4d8] shadow-[8px_10px_0px_#731e17] md:max-w-[740px] md:rounded-[26px] md:p-5"
          >
            {/* Subtle warm AURELLO ambient glow via zero-blur radial gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(239,85,48,0.28)_0%,transparent_70%)]"
            />

            <div className="relative flex items-start gap-3 md:items-center md:gap-4">
              <CuteLaptopMascot />

              <div className="min-w-0 flex-1 pr-8 md:pr-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[9px] font-bold uppercase tracking-[0.08em] text-[#fff4d8] md:px-3 md:py-1 md:text-[11px]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fff4d8]" />
                    <span>Laptop Tip</span>
                  </span>
                  <span className="font-script-accent text-lg leading-none font-bold text-[#e5a97c] md:text-2xl">
                    tiny note for you ~
                  </span>
                </div>

                <p className="mt-1 font-[family-name:var(--font-display)] text-sm font-bold leading-snug tracking-tight text-[#fff4d8] md:mt-1.5 md:text-[21px]">
                  Use a laptop for an even better experience ✨
                </p>

                <p className="mt-0.5 text-[11px] leading-snug text-[#fcecd3]/85 md:mt-1 md:text-[15px] md:leading-relaxed">
                  Everything works smoothly right here too — switch to a laptop anytime for full-scale 3D hover tilt &amp; shader animations.
                </p>
              </div>

              {/* Quick action + Prominent X ("cut") button */}
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={dismiss}
                  className="hidden items-center gap-1.5 rounded-full border border-[#fff4d8]/25 bg-[#fff4d8] px-4 py-2 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.05em] text-[#120403] transition hover:bg-[#ef5530] hover:text-[#fff4d8] md:inline-flex cursor-pointer"
                >
                  <span>Got it</span>
                </button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  onClick={dismiss}
                  aria-label="Close laptop notice"
                  title="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] text-[#fff4d8] shadow transition-colors hover:border-[#fff4d8] hover:bg-[#ef5530] md:h-10 md:w-10 cursor-pointer"
                >
                  <X className="h-4 w-4 md:h-5 md:w-5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
