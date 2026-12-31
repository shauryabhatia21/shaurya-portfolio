"use client";

import * as React from "react";
import {
  Award,
  Check,
  Copy,
  Cpu,
  FileText,
  GraduationCap,
  MapPin,
  Rocket,
  Sparkles,
} from "lucide-react";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  TechLogoMark,
} from "@/components/portfolio/brand-icons";
import { TechBandBackdrop } from "@/components/portfolio/tech-backdrop";
import {
  type ClickOrigin,
  getClickOrigin,
  handleSpotlightLeave,
  handleSpotlightMove,
} from "@/lib/interaction-utils";
import {
  ACHIEVEMENTS,
  EDUCATION,
  FEATURED_PROJECTS,
  IDENTITY,
  LANGUAGE_LOGOS,
} from "@/lib/portfolio-data";
import { trackClick } from "@/lib/client-tracker";
import { cn } from "@/lib/utils";

export function AboutAndStackSections({
  onOpenResume,
}: {
  onOpenResume?: (origin?: ClickOrigin) => void;
}) {
  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const [selectedLogoId, setSelectedLogoId] = React.useState(
    LANGUAGE_LOGOS[0].id,
  );
  const [logoSelectTick, setLogoSelectTick] = React.useState(0);
  const [avatarLoaded, setAvatarLoaded] = React.useState(false);

  const aboutRef = React.useRef<HTMLElement>(null);
  const spinRingRef = React.useRef<HTMLDivElement>(null);
  const avatarImgRef = React.useRef<HTMLImageElement>(null);
  const passCardRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const img = avatarImgRef.current;
    if (img?.complete && img.naturalWidth > 0) setAvatarLoaded(true);
  }, []);

  // Pause conic-gradient ring spin when #about leaves viewport (zero mid-scroll re-renders)
  React.useEffect(() => {
    const node = aboutRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (spinRingRef.current) {
          spinRingRef.current.style.animationPlayState = entry?.isIntersecting
            ? "running"
            : "paused";
        }
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const selectedLogo =
    LANGUAGE_LOGOS.find((item) => item.id === selectedLogoId) ??
    LANGUAGE_LOGOS[0];

  const handleCopyEmail = async () => {
    trackClick({
      eventName: "email_copy",
      targetLabel: "Email Copy",
      section: "About",
    });
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${IDENTITY.email}`;
    }
  };

  const handlePassPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (passDragRef.current.active || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(1, r.width);
    const py = (e.clientY - r.top) / Math.max(1, r.height);
    const rx = (-(py - 0.5) * 14).toFixed(2);
    const ry = ((px - 0.5) * 14).toFixed(2);
    e.currentTarget.style.transform = `perspective(900px) rotate(0deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.025)`;
    e.currentTarget.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    e.currentTarget.dataset.glare = "1";
  };

  const handlePassPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (passDragRef.current.active) return;
    e.currentTarget.style.transform = "perspective(900px) rotate(-1.5deg)";
    e.currentTarget.dataset.glare = "0";
  };

  // Axis-locked Velocity-Based Drag Tilt on Developer Pass ('30):
  // dragging horizontally/angulary swings the card proportionally to pointer speed and settles elastically.
  const passDragRef = React.useRef({
    active: false,
    axis: "pending" as "pending" | "drag" | "scroll",
    pointerType: "mouse",
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    x: 0,
    y: 0,
    rotZ: -1.5,
    rotY: 0,
    raf: 0,
  });

  React.useEffect(() => {
    const startPassSpring = () => {
      const s = passDragRef.current;
      if (s.raf) return;
      const step = () => {
        const card = passCardRef.current;
        if (!card) {
          s.raf = 0;
          return;
        }
        const targetRotZ = s.active ? -1.5 + Math.max(-13, Math.min(13, s.vx * 14)) : -1.5;
        const targetRotY = s.active ? Math.max(-16, Math.min(16, s.x * 0.14)) : 0;
        const targetX = s.active ? Math.max(-56, Math.min(56, s.x * 0.55)) : 0;
        const targetY = s.active ? Math.max(-18, Math.min(18, s.y * 0.25)) : 0;

        const k = s.active ? 0.34 : 0.14;
        const prevX = parseFloat(card.dataset.px || "0");
        const prevY = parseFloat(card.dataset.py || "0");
        const nx = prevX + (targetX - prevX) * k;
        const ny = prevY + (targetY - prevY) * k;
        s.rotZ += (targetRotZ - s.rotZ) * (s.active ? 0.36 : 0.15);
        s.rotY += (targetRotY - s.rotY) * (s.active ? 0.32 : 0.15);
        s.vx *= 0.86;

        card.dataset.px = String(nx);
        card.dataset.py = String(ny);
        card.style.transition = s.active ? "none" : "";
        card.style.transform = `perspective(900px) translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0) rotate(${s.rotZ.toFixed(2)}deg) rotateY(${s.rotY.toFixed(2)}deg)`;

        if (
          s.active ||
          Math.abs(nx) > 0.2 ||
          Math.abs(ny) > 0.2 ||
          Math.abs(s.rotZ + 1.5) > 0.08 ||
          Math.abs(s.rotY) > 0.08
        ) {
          s.raf = requestAnimationFrame(step);
        } else {
          s.raf = 0;
          card.dataset.px = "0";
          card.dataset.py = "0";
          card.style.transform = "perspective(900px) rotate(-1.5deg)";
        }
      };
      s.raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const s = passDragRef.current;
      if (!s.active) return;
      const dx = e.clientX - s.startX;
      const dy = e.clientY - s.startY;
      if (s.axis === "pending") {
        if (Math.hypot(dx, dy) < 7) return;
        if (s.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx) * 1.1) {
          s.active = false;
          s.axis = "scroll";
          return;
        }
        s.axis = "drag";
      }
      if (s.axis !== "drag") return;
      const now = performance.now();
      const dt = Math.max(1, now - s.lastTime);
      const stepDx = e.clientX - s.lastX;
      s.vx = s.vx * 0.45 + (stepDx / dt) * 16.67 * 0.55;
      s.lastX = e.clientX;
      s.lastTime = now;
      s.x = dx;
      s.y = dy;
      startPassSpring();
    };

    const onEnd = () => {
      const s = passDragRef.current;
      if (!s.active) return;
      s.active = false;
      s.axis = "pending";
      s.x = 0;
      s.y = 0;
      startPassSpring();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    return () => {
      if (passDragRef.current.raf) cancelAnimationFrame(passDragRef.current.raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, []);

  const handlePassPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = passDragRef.current;
    s.active = true;
    s.axis = "pending";
    s.pointerType = e.pointerType;
    s.startX = e.clientX;
    s.startY = e.clientY;
    s.lastX = e.clientX;
    s.lastTime = performance.now();
    s.vx = 0;
  };

  return (
    <>
      {/* SECTION 2: Slanted Coral Band (ARCA "GALLERISTS AND MAKERS" + Path Draw + 3D Pass Tilt) */}
      <section
        ref={aboutRef}
        id="about"
        className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-about-bg)] text-[var(--band-about-fg)] pt-14 pb-16 sm:pt-20 sm:pb-22 lg:pt-28 lg:pb-32"
      >
        <TechBandBackdrop variant="about" />
        <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-5 lg:px-10">
          <div className="grid gap-6 md:grid-cols-12 md:items-center md:gap-6 lg:gap-10">
            {/* Left: Crisp Geometric Halo + Circular Instagram-DP Portrait + 3D Developer Pass */}
            <div
              className="relative flex flex-col items-center justify-center gap-6 md:col-span-5 md:gap-7 lg:gap-8"
              style={{ perspective: "1100px" }}
            >
              <svg
                data-gsap-scrub-spin
                viewBox="0 0 360 360"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 opacity-80 will-change-transform md:h-[320px] md:w-[320px] lg:h-[430px] lg:w-[430px]"
                aria-hidden="true"
              >
                <circle
                  data-gsap-stroke
                  cx="180"
                  cy="180"
                  r="146"
                  fill="none"
                  stroke="#731e17"
                  strokeWidth="26"
                  strokeDasharray="845 90"
                  strokeLinecap="round"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="164"
                  fill="none"
                  stroke="#fff4d8"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                  strokeDasharray="8 12"
                />
                <g className="animate-orbit-cw">
                  <circle cx="180" cy="16" r="4.5" fill="#ef5530" />
                  <circle cx="180" cy="344" r="3.5" fill="#fff4d8" fillOpacity="0.8" />
                </g>
              </svg>

              {/* Big Circular Instagram-DP Style Portrait */}
              <div data-gsap-pop className="relative z-20">
                <div className="group/dp flex flex-col items-center transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]">
                  <div className="relative rounded-full p-[4px] shadow-[0_24px_54px_rgba(22,5,4,0.48)]">
                    <div
                      aria-hidden="true"
                      className="animate-halo-breath pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(239,85,48,0.34)_0%,transparent_68%)]"
                    />
                    <div
                      ref={spinRingRef}
                      aria-hidden="true"
                      className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#ef5530,#fff4d8,#731e17,#e5a97c,#ef5530)]"
                    />
                    <div className="relative rounded-full bg-[#120403] p-1 lg:p-1.5">
                      <div className="relative h-36 w-36 overflow-hidden rounded-full bg-[#1e0806] ring-2 ring-[#fff4d8]/25 md:h-40 md:w-40 lg:h-52 lg:w-52">
                        <div
                          aria-hidden="true"
                          className={`skeleton-shimmer pointer-events-none absolute inset-0 z-10 rounded-full transition-opacity duration-350 ease-out ${
                            avatarLoaded ? "opacity-0" : "opacity-100"
                          }`}
                        />
                        <img
                          ref={avatarImgRef}
                          src="/images/shaurya-avatar.jpg"
                          alt="Shaurya Bhatia circular portrait"
                          width={384}
                          height={384}
                          decoding="async"
                          onLoad={() => setAvatarLoaded(true)}
                          className={`relative z-0 h-full w-full rounded-full object-cover object-center transition-opacity duration-350 ease-out select-none ${
                            avatarLoaded ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                  <span className="-mt-4 relative z-10 inline-flex items-center gap-1.5 rounded-full border border-[#fff4d8]/35 bg-[#120403] px-3 py-1 font-[family-name:var(--font-display)] text-[9.5px] font-bold uppercase leading-none tracking-[0.07em] text-[#fff4d8] shadow-lg transition-transform duration-200 group-hover/dp:-translate-y-0.5 lg:px-3.5 lg:py-1.5 lg:text-[10px] lg:tracking-[0.08em]">
                    <span className="relative flex h-2 w-2 items-center justify-center transition-transform duration-200 group-hover/dp:scale-125">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef5530] opacity-75 motion-reduce:animate-none" />
                      <span className="relative h-2 w-2 rounded-full bg-[#ef5530]" />
                    </span>
                    <span>Shaurya Bhatia · CSE ’30</span>
                  </span>
                </div>
              </div>

              <div data-gsap-pop className="relative z-10 w-full max-w-[325px] md:max-w-[310px] lg:max-w-[360px]">
                <div
                  ref={passCardRef}
                  style={{
                    transform: "perspective(900px) rotate(-1.5deg)",
                    transformStyle: "preserve-3d",
                  }}
                  onPointerDown={handlePassPointerDown}
                  onPointerMove={handlePassPointerMove}
                  onPointerLeave={handlePassPointerLeave}
                  className="card-hover-sweep group/pass w-full touch-pan-y select-none overflow-hidden rounded-3xl border-2 border-[#160504] bg-[#120403] p-4 text-[#fff4d8] shadow-[10px_12px_0px_#731e17] transition-transform duration-200 ease-out active:cursor-grabbing active:scale-[0.985] cursor-grab lg:p-6 lg:shadow-[14px_16px_0px_#731e17]"
                >
                  <div className="holo-card-glare" aria-hidden="true" />
                  <div className="flex items-center justify-between border-b border-[#fff4d8]/15 pb-2.5 lg:pb-3">
                    <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-display)] text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#e5a97c] lg:text-[10px] lg:tracking-[0.16em]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ef5530] animate-pulse motion-reduce:animate-none" />
                      <span>DEVELOPER PASS · ’30</span>
                    </span>
                    <span className="badge-glint animate-badge-float rounded-full bg-[#ef5530] px-2 py-0.5 font-[family-name:var(--font-display)] text-[9px] font-bold uppercase tracking-[0.06em] text-[#fff4d8] lg:px-2.5 lg:text-[10px]">
                      GOOGLE STEP
                    </span>
                  </div>

                <div className="mt-3 flex items-start justify-between gap-2.5 lg:mt-4 lg:gap-3">
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight lg:text-2xl">
                      {IDENTITY.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#e5a97c] lg:text-xs">
                      B.Tech CSE Core · Bennett University
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] font-condensed text-lg text-[#fff4d8] transition-transform duration-300 group-hover/pass:scale-105 group-hover/pass:rotate-6 lg:h-11 lg:w-11 lg:text-xl">
                    SB
                  </div>
                </div>

                <p className="mt-2.5 text-[11px] leading-relaxed text-[#fcecd3]/85 lg:mt-3 lg:text-xs">
                  {IDENTITY.targetGoal}
                </p>

                <div className="mt-3 flex items-center gap-1.5 font-[family-name:var(--font-display)] text-[11px] text-[#e5a97c] lg:mt-4 lg:gap-2 lg:text-xs">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#ef5530] transition-transform duration-200 group-hover/pass:-translate-y-0.5" />
                  <span>{IDENTITY.location}</span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5 lg:mt-4 lg:gap-2">
                  <a
                    href={IDENTITY.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/social inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-medium transition hover:bg-[#ef5530] active:scale-95 lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <GitHubIcon className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/social:scale-110 group-hover/social:-rotate-6 lg:h-3.5 lg:w-3.5" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={IDENTITY.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/social inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-medium transition hover:bg-[#ef5530] active:scale-95 lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <LinkedInIcon className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/social:scale-110 group-hover/social:-rotate-6 lg:h-3.5 lg:w-3.5" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={IDENTITY.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/social inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-medium transition hover:bg-[#ef5530] active:scale-95 lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <InstagramIcon className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/social:scale-110 group-hover/social:rotate-6 lg:h-3.5 lg:w-3.5" />
                    <span>Instagram</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-track-managed="true"
                  data-track-label="Email Copy"
                  data-track-event="email_copy"
                  className="animate-tap-ring group/email mt-2 flex w-full items-center justify-between rounded-xl bg-[#fff4d8] px-3 py-2 font-mono text-[10px] font-semibold text-[#160504] transition hover:bg-[#fcecd3] active:scale-[0.98] lg:mt-2.5 lg:px-3.5 lg:py-2.5 lg:text-[11px] cursor-pointer"
                >
                  <span className="truncate">{IDENTITY.email}</span>
                  {copiedEmail ? (
                    <Check className="animate-pop-check h-3 w-3 shrink-0 text-[#731e17] lg:h-3.5 lg:w-3.5" />
                  ) : (
                    <Copy className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/email:scale-110 group-hover/email:rotate-6 lg:h-3.5 lg:w-3.5" />
                  )}
                </button>

                {onOpenResume ? (
                  <button
                    type="button"
                    onClick={(e) => onOpenResume(getClickOrigin(e))}
                    data-track-managed="true"
                    data-track-label="Resume/CV"
                    data-track-event="resume_open"
                    className="animate-tap-ring group/res mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#ef5530]/60 bg-[#ef5530] px-3 py-2 font-[family-name:var(--font-display)] text-[10.5px] font-bold uppercase tracking-[0.05em] text-[#fff4d8] transition hover:bg-[#ff6944] active:scale-[0.98] lg:gap-2 lg:px-3.5 lg:py-2.5 lg:text-xs lg:tracking-[0.06em] cursor-pointer"
                  >
                    <FileText className="h-3 w-3 transition-transform duration-200 group-hover/res:-translate-y-0.5 group-hover/res:-rotate-6 lg:h-3.5 lg:w-3.5" />
                    <span>Open Printable Resume (PDF)</span>
                  </button>
                ) : null}
                </div>
              </div>
            </div>

            {/* Right: Giant Condensed Header + Narrative + Education Timeline */}
            <div className="md:col-span-7">
              <div className="overflow-hidden">
                <div data-gsap-heading className="flex items-start gap-2">
                  <h2 className="font-condensed text-[clamp(2.5rem,6vw,6.8rem)] uppercase tracking-tight leading-[0.86]">
                    SOFTWARE &amp;
                    <br />
                    SYSTEMS BUILDER
                  </h2>
                  <Sparkles
                    className="animate-sparkle-twinkle mt-1.5 h-7 w-7 shrink-0 text-[#fff4d8] md:h-8 md:w-8 lg:mt-2 lg:h-11 lg:w-11"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="relative mt-4 pt-4 lg:mt-6 lg:pt-5">
                <span
                  data-gsap-line
                  className="absolute top-0 right-0 left-0 h-px origin-left bg-current/25"
                  aria-hidden="true"
                />
                <p data-gsap-clip className="max-w-2xl text-sm leading-relaxed font-medium md:text-[14.5px] lg:text-lg">
                  {IDENTITY.narrative}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-2 font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.05em] lg:mt-4 lg:gap-2.5 lg:text-[11px]">
                  <span
                    data-gsap-pill
                    className="group/chip inline-flex items-center gap-1.5 rounded-full bg-[#120403] px-3 py-1.5 leading-none text-[#fff4d8] transition-transform duration-150 hover:-translate-y-0.5 lg:px-3.5"
                  >
                    <Cpu className="h-3 w-3 shrink-0 text-[#ef5530] transition-transform duration-200 group-hover/chip:rotate-12 lg:h-3.5 lg:w-3.5" />
                    Software + Verilog RTL / RISC-V
                  </span>
                  <span
                    data-gsap-pill
                    className="group/chip inline-flex items-center gap-1.5 rounded-full bg-[#fff4d8] px-3 py-1.5 leading-none font-semibold text-[#160504] transition-transform duration-150 hover:-translate-y-0.5 lg:px-3.5"
                  >
                    <GraduationCap className="h-3 w-3 shrink-0 text-[#731e17] transition-transform duration-200 group-hover/chip:-rotate-6 lg:h-3.5 lg:w-3.5" />
                    {IDENTITY.availability}
                  </span>
                </div>
              </div>

              {/* Education Timeline Cards (compact proportion on mobile & desktop) */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 md:gap-3 lg:mt-7 lg:gap-4">
                {EDUCATION.map((edu, idx) => (
                  <div key={edu.id} data-gsap-pop className="h-full">
                    <div className="group/edu h-full rounded-2xl border border-[#160504]/25 bg-[#fff4d8] p-2.5 text-[#160504] shadow-lg transition-all duration-200 hover:-translate-y-1 hover:border-[#ef5530] active:scale-[0.985] md:p-3 lg:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 font-[family-name:var(--font-display)] text-[8.5px] font-bold uppercase leading-none tracking-[0.05em] lg:px-2.5 lg:py-1 lg:text-[10px]",
                          idx === 0
                            ? "bg-[#ef5530] text-[#fff4d8]"
                            : "bg-[#731e17] text-[#fff4d8]",
                        )}
                      >
                        {edu.status}
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-[9.5px] font-semibold text-[#731e17] transition-all duration-200 group-hover/edu:scale-105 group-hover/edu:text-[#ef5530] lg:text-[11px]">
                        {edu.period}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-[12.5px] leading-tight font-bold md:mt-2 md:text-[13.5px] lg:mt-2.5 lg:text-base">
                      {edu.institution}
                    </h3>
                    <p className="mt-0.5 text-[10px] leading-snug font-semibold text-[#731e17] lg:text-xs">
                      {edu.degree}
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-sans)] text-[9.5px] leading-snug opacity-75 lg:text-[11px]">
                      {edu.department} · {edu.location}
                    </p>
                    <span
                      aria-hidden="true"
                      className="my-1.5 block h-px origin-left scale-x-0 bg-[#ef5530]/45 transition-transform duration-300 group-hover/edu:scale-x-100"
                    />

                    <ul data-gsap-list className="space-y-1 text-[10px] leading-[1.3] opacity-90 lg:space-y-1.5 lg:text-xs lg:leading-snug">
                      {edu.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5 sm:gap-2">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#ef5530] transition-transform duration-200 group-hover/edu:scale-125 sm:mt-1.5 sm:h-1.5 sm:w-1.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Slanted Citrus Peach Band ("THE PASS" + "DIRECT SUPPORT" + Photo 3 Tech Logo Strip) */}
      <section
        id="stack"
        className="slant-band-reverse tech-surface relative overflow-hidden bg-[var(--band-stack-bg)] text-[var(--band-stack-fg)] pt-14 pb-0 sm:pt-18 lg:pt-24"
      >
        <TechBandBackdrop variant="stack" />
        <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-5 lg:px-10">
          {/* Upper ARCA "THE PASS" layout -> LIVE BUILDS */}
          <div className="border-b border-current/25 pb-10 sm:pb-12 lg:pb-16">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div data-gsap-heading>
                <h2 className="font-condensed text-[clamp(3rem,9.5vw,9.5rem)] uppercase tracking-tight leading-[0.84]">
                  LIVE BUILDS
                </h2>
              </div>
                <span
                  data-gsap-badge
                  className="badge-glint inline-flex items-center gap-2 rounded-full bg-[#120403] px-3 py-1 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#fff4d8] lg:px-4 lg:py-1.5 lg:text-xs"
                >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef5530] opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef5530]" />
                </span>
                6 Live Shipped Deployments
              </span>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-12 md:items-center md:gap-5 lg:mt-8 lg:gap-6">
              <div className="grid grid-cols-2 gap-2.5 md:col-span-6 md:gap-3">
                {FEATURED_PROJECTS.map((proj, idx) => (
                  <div
                    key={proj.id}
                    data-gsap-pop
                    className={cn(
                      "h-full",
                      proj.isFlagship
                        ? "col-span-2"
                        : idx % 2 === 0
                          ? "sm:translate-y-2 lg:translate-y-2.5"
                          : "",
                    )}
                  >
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerMove={handleSpotlightMove}
                      onPointerLeave={handleSpotlightLeave}
                      className={cn(
                        "group relative block h-full overflow-hidden rounded-2xl border p-3 text-[#fff4d8] shadow-xl transition-all duration-200 hover:-translate-y-1.5 hover:rotate-0 hover:border-[#ef5530] active:scale-[0.98] lg:p-4",
                        proj.isFlagship
                          ? "border-2 border-[#ef5530] bg-gradient-to-br from-[#1b0504] via-[#120403] to-[#2e0b08]"
                          : proj.isTopProject
                            ? cn(
                                "border-[#ef5530]/65 bg-gradient-to-br from-[#190504] to-[#260908]",
                                idx % 2 === 0 ? "-rotate-[0.7deg]" : "rotate-[0.7deg]",
                              )
                            : cn(
                                "border-[#160504]/25 bg-[#120403]",
                                idx % 2 === 0 ? "-rotate-[0.7deg]" : "rotate-[0.7deg]",
                              ),
                      )}
                    >
                      <div className="holo-card-glare" aria-hidden="true" />
                      <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-display)] text-[9px] font-semibold tracking-[0.06em] lg:text-[10px]">
                        <span
                          className={
                            proj.isFlagship || proj.isTopProject
                              ? "rounded-full bg-[#ef5530] px-2 py-0.5 font-bold uppercase text-[#fff4d8]"
                              : "text-[#e5a97c]"
                          }
                        >
                          {proj.badge}
                        </span>
                        <span className="text-[#e5a97c] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          ↗
                        </span>
                      </div>
                      <div className="mt-1.5 font-[family-name:var(--font-display)] text-sm font-bold md:text-[15px] lg:mt-2 lg:text-lg">
                        {proj.shortTitle}
                      </div>
                      <div className="mt-0.5 font-[family-name:var(--font-sans)] text-[10px] text-[#fcecd3]/80 lg:mt-1 lg:text-[11px]">
                        {proj.cardMetric}
                      </div>
                      <span
                        aria-hidden="true"
                        className="mt-2 block h-[2px] origin-left scale-x-0 rounded-full bg-[#ef5530] transition-transform duration-300 group-hover:scale-x-100"
                      />
                    </a>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 border-t border-current/25 pt-5 sm:grid-cols-2 md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-6 lg:gap-6 lg:pl-8">
                <div data-gsap-clip>
                  <p className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.08em] text-[#731e17] lg:text-xs">
                    Flagship Cloud, FinTech &amp; 3D WebGL
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed font-medium md:text-[13px] lg:mt-2 lg:text-base">
                    Led by AttendX (#1 Flagship Ecosystem) and LoanEMI Pro (Top Indian FinTech EMI Analytics), alongside a 120 Hz Three.js driving simulator, AI workspace, and e-commerce builds.
                  </p>
                </div>
                <div data-gsap-clip>
                  <p className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.08em] text-[#731e17] lg:text-xs">
                    Built From Scratch
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed font-medium md:text-[13px] lg:mt-2 lg:text-base">
                    Zero boilerplate clutter: clean vanilla ES modules, React 19 + TypeScript, normalized MySQL schemas, Python expert systems, and RTL Verilog foundations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Lower ARCA "DIRECT SUPPORT" split header -> LANGUAGES & TECH */}
          <div className="grid gap-5 py-8 md:grid-cols-12 md:items-end md:py-10 lg:gap-6 lg:py-14">
            <div data-gsap-heading className="md:col-span-7">
              <h2 className="font-condensed text-[clamp(2.8rem,8.4vw,7.5rem)] uppercase tracking-tight leading-[0.86]">
                LANGUAGES &amp; TECH
              </h2>
            </div>

            <div data-gsap-pop className="md:col-span-5 md:border-l md:border-current/25 md:pl-6 lg:pl-8">
              <p className="text-sm leading-relaxed font-semibold md:text-[15px] lg:text-xl">
                <span className="relative inline-block pb-0.5">
                  Python, C++, C, SQL, TypeScript &amp; Verilog RTL
                  <span
                    data-gsap-line
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-[2.5px] origin-left bg-[#731e17]"
                  />
                </span>{" "}
                — click any technology card below to inspect where it powers real shipped projects.
              </p>
              <div className="mt-2.5 overflow-hidden rounded-xl bg-[#120403] px-3 py-2 font-mono text-[11px] text-[#fff4d8] lg:mt-3 lg:px-4 lg:py-2.5 lg:text-xs">
                <div key={selectedLogo.id} className="animate-ui-rise">
                  <span className="font-bold text-[#ef5530]">
                    {selectedLogo.name}
                  </span>{" "}
                  · {selectedLogo.category} → {selectedLogo.projectsNote}
                  <span aria-hidden="true" className="animate-terminal-cursor ml-1 inline-block font-bold text-[#ef5530]">
                    _
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Photo 3 Exact Replacement: GSAP Scroll-Velocity & Draggable Tech Logo Strip */}
        <div
          data-gsap-pop
          className="relative z-10 border-t border-current/25 bg-[#731e17] pt-4 pb-12 sm:pt-5 sm:pb-14 lg:pb-20"
        >
          <div className="mx-auto mb-3 flex max-w-[1640px] items-center justify-between px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#fcecd3]/70 sm:px-5 lg:px-10">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ef5530] animate-pulse motion-reduce:animate-none" />
              <span>Interactive Stack Track · Drag or Click Tile</span>
            </span>
            <span className="animate-drag-cue hidden text-[#e5a97c] sm:inline-block">⇄ SLIDE</span>
          </div>
          <div className="touch-pan-y select-none overflow-hidden cursor-grab active:cursor-grabbing">
            <div
              data-gsap-marquee
              className="flex w-max items-stretch gap-3 px-4 will-change-transform lg:gap-4"
            >
              {[...LANGUAGE_LOGOS, ...LANGUAGE_LOGOS].map((item, idx) => {
                const isSelected = selectedLogoId === item.id;
                return (
                  <button
                    key={`${item.id}-${idx}`}
                    type="button"
                    data-tile-active={isSelected ? "true" : "false"}
                    onClick={() => {
                      setSelectedLogoId(item.id);
                      setLogoSelectTick((t) => t + 1);
                    }}
                    className={cn(
                      "card-hover-sweep group relative flex h-[120px] w-[120px] shrink-0 flex-col items-center justify-between overflow-hidden rounded-2xl border p-3 text-center transition-all duration-200 hover:-translate-y-1.5 hover:scale-[1.04] active:scale-[0.96] cursor-pointer md:h-[132px] md:w-[132px] md:p-3.5 lg:h-[154px] lg:w-[154px] lg:p-4",
                      isSelected
                        ? "border-[#fff4d8] bg-[#ef5530] text-[#fff4d8] shadow-[0_14px_30px_-8px_rgba(239,85,48,0.65)]"
                        : "border-[#fff4d8]/20 bg-[#120403] text-[#fff4d8] hover:border-[#e5a97c]",
                      isSelected && logoSelectTick > 0 ? "animate-tile-bounce" : "",
                    )}
                  >
                    {isSelected ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#fff4d8] animate-ping motion-reduce:animate-none"
                      />
                    ) : null}
                    <span className="font-[family-name:var(--font-display)] text-[9.5px] font-medium uppercase tracking-[0.06em] opacity-80 lg:text-[10px]">
                      {item.category}
                    </span>
                    <TechLogoMark
                      id={item.id}
                      className="h-10 w-10 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 md:h-11 md:w-11 lg:h-14 lg:w-14"
                    />
                    <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-tight lg:text-sm">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Slanted Deep Burgundy Band (ARCA "SIMPLIFY*" + Crisp Geometric X + 2x2 Grid) */}
      <section
        id="milestones"
        className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-milestones-bg)] text-[var(--band-milestones-fg)] pt-14 pb-16 sm:pt-20 sm:pb-22 lg:pt-24 lg:pb-28"
      >
        <TechBandBackdrop variant="milestones" />
        <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-5 lg:px-10">
          <div className="grid gap-6 md:grid-cols-12 md:items-center md:gap-6 lg:gap-10">
            <div className="md:col-span-5">
              <div className="overflow-hidden">
                <div data-gsap-heading className="flex items-start gap-2">
                  <h2 className="font-condensed text-[clamp(2.8rem,7.2vw,7.4rem)] uppercase tracking-tight leading-[0.86]">
                    MILESTONES
                  </h2>
                  <span className="animate-badge-float inline-block font-condensed text-4xl text-[#ef5530] transition-transform duration-300 hover:rotate-90 hover:scale-125 md:text-5xl lg:text-6xl">
                    *
                  </span>
                </div>
              </div>

              <p data-gsap-clip className="mt-4 max-w-md text-sm leading-relaxed opacity-90 md:text-[14.5px] lg:mt-6 lg:text-lg">
                Verifiable first-semester engineering output — backed by deployed URLs, public GitHub repositories, automated Node checks, and official credentials.
              </p>

              <div data-gsap-badge className="animate-tap-ring card-hover-sweep group/proof mt-4 inline-flex items-center gap-2 rounded-full border border-current/25 px-3 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] transition-colors duration-200 hover:border-[#ef5530] lg:mt-6 lg:px-4 lg:py-2 lg:text-xs">
                <Award className="h-3.5 w-3.5 text-[#ef5530] transition-transform duration-200 group-hover/proof:rotate-12 group-hover/proof:scale-110 lg:h-4 lg:w-4" />
                <span>Every Claim Backed by Proof</span>
              </div>
            </div>

            <div className="relative md:col-span-7 md:border-l md:border-current/20 md:pl-6 lg:pl-10">
              <svg
                data-gsap-scrub-spin
                viewBox="0 0 400 400"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 opacity-75 will-change-transform md:h-[340px] md:w-[340px] lg:h-[420px] lg:w-[420px]"
                aria-hidden="true"
              >
                <path
                  data-gsap-stroke
                  d="M45 55 L355 345"
                  stroke="#ef5530"
                  strokeWidth="34"
                  strokeLinecap="round"
                />
                <path
                  data-gsap-stroke
                  d="M345 45 L55 355"
                  stroke="#ef5530"
                  strokeWidth="34"
                  strokeLinecap="round"
                />
              </svg>

              <div className="relative z-10 grid grid-cols-2 gap-2.5 md:gap-3 lg:gap-4">
                {ACHIEVEMENTS.map((item, idx) => (
                  <div
                    key={item.id}
                    data-gsap-pop
                    className={cn(
                      "h-full",
                      idx % 2 === 1 ? "translate-y-2 lg:translate-y-4" : "",
                    )}
                  >
                    <article
                      onPointerMove={handleSpotlightMove}
                      onPointerLeave={handleSpotlightLeave}
                      className="group relative flex h-full min-h-[124px] flex-col justify-between overflow-hidden rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-2.5 text-[#fff4d8] shadow-2xl transition-all duration-200 hover:-translate-y-1.5 hover:border-[#ef5530] active:scale-[0.98] md:min-h-[144px] md:p-3.5 lg:min-h-[168px] lg:p-5"
                    >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2 bottom-1.5 font-mono text-[10px] text-[#ef5530] opacity-25 transition-all duration-200 group-hover:scale-125 group-hover:opacity-85"
                    >
                      +
                    </span>
                    <div className="holo-card-glare" aria-hidden="true" />
                    <div className="relative z-10 flex items-center justify-between gap-1.5">
                      <span
                        data-gsap-milestone-num
                        className="font-mono text-xs font-bold text-[#e5a97c] transition-transform duration-200 group-hover:scale-110 lg:text-sm"
                      >
                        {item.num}
                      </span>
                      <span className="badge-glint truncate rounded-full bg-[#731e17] px-2 py-0.5 font-[family-name:var(--font-display)] text-[8.5px] font-semibold uppercase tracking-[0.04em] text-[#fff4d8] lg:px-2.5 lg:text-[10px]">
                        {item.metric}
                      </span>
                    </div>

                    <div className="mt-2 lg:mt-3">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="font-[family-name:var(--font-display)] text-[13px] leading-tight font-bold tracking-tight md:text-[14.5px] lg:text-lg">
                          {item.title}
                        </h3>
                        <Rocket className="h-3.5 w-3.5 shrink-0 text-[#ef5530] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 lg:h-4 lg:w-4" />
                      </div>
                      <p className="mt-1 text-[10px] leading-[1.32] text-[#fcecd3]/85 md:text-[11px] lg:mt-1.5 lg:text-xs lg:leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
