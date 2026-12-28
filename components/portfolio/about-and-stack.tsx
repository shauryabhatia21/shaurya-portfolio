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
  onOpenResume?: () => void;
}) {
  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const [selectedLogoId, setSelectedLogoId] = React.useState(
    LANGUAGE_LOGOS[0].id,
  );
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
    if (e.pointerType !== "mouse") return;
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
    e.currentTarget.style.transform = "perspective(900px) rotate(-1.5deg)";
    e.currentTarget.dataset.glare = "0";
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
                viewBox="0 0 360 360"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 opacity-80 md:h-[320px] md:w-[320px] lg:h-[430px] lg:w-[430px]"
                aria-hidden="true"
              >
                <circle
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
              </svg>

              {/* Big Circular Instagram-DP Style Portrait */}
              <div data-gsap-pop className="relative z-20">
                <div className="flex flex-col items-center transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]">
                  <div className="relative rounded-full p-[4px] shadow-[0_24px_54px_rgba(22,5,4,0.48)]">
                    <div
                      ref={spinRingRef}
                      aria-hidden="true"
                      className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#ef5530,#fff4d8,#731e17,#e5a97c,#ef5530)]"
                    />
                    <div className="relative rounded-full bg-[#120403] p-1 lg:p-1.5">
                      <div className="relative h-36 w-36 overflow-hidden rounded-full bg-[#1e0806] ring-2 ring-[#fff4d8]/25 md:h-40 md:w-40 lg:h-52 lg:w-52">
                        {!avatarLoaded ? (
                          <div
                            aria-hidden="true"
                            className="skeleton-shimmer absolute inset-0 rounded-full"
                          />
                        ) : null}
                        <img
                          ref={avatarImgRef}
                          src="/images/shaurya-avatar.jpg"
                          alt="Shaurya Bhatia circular portrait"
                          width={384}
                          height={384}
                          decoding="async"
                          onLoad={() => setAvatarLoaded(true)}
                          className={`relative z-10 h-full w-full rounded-full object-cover object-center transition-opacity duration-300 select-none ${
                            avatarLoaded ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                  <span className="-mt-4 relative z-10 inline-flex items-center gap-1.5 rounded-full border border-[#fff4d8]/35 bg-[#120403] px-3 py-1 font-[family-name:var(--font-display)] text-[9.5px] font-bold uppercase leading-none tracking-[0.07em] text-[#fff4d8] shadow-lg lg:px-3.5 lg:py-1.5 lg:text-[10px] lg:tracking-[0.08em]">
                    <span className="h-2 w-2 rounded-full bg-[#ef5530]" />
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
                  onPointerMove={handlePassPointerMove}
                  onPointerLeave={handlePassPointerLeave}
                  className="w-full overflow-hidden rounded-3xl border-2 border-[#160504] bg-[#120403] p-4 text-[#fff4d8] shadow-[10px_12px_0px_#731e17] transition-transform duration-200 ease-out active:scale-[0.985] lg:p-6 lg:shadow-[14px_16px_0px_#731e17]"
                >
                  <div className="holo-card-glare" aria-hidden="true" />
                  <div className="flex items-center justify-between border-b border-[#fff4d8]/15 pb-2.5 lg:pb-3">
                    <span className="font-[family-name:var(--font-display)] text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#e5a97c] lg:text-[10px] lg:tracking-[0.16em]">
                      DEVELOPER PASS · ’30
                    </span>
                    <span className="animate-badge-float rounded-full bg-[#ef5530] px-2 py-0.5 font-[family-name:var(--font-display)] text-[9px] font-bold uppercase tracking-[0.06em] text-[#fff4d8] lg:px-2.5 lg:text-[10px]">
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
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] font-condensed text-lg text-[#fff4d8] lg:h-11 lg:w-11 lg:text-xl">
                    SB
                  </div>
                </div>

                <p className="mt-2.5 text-[11px] leading-relaxed text-[#fcecd3]/85 lg:mt-3 lg:text-xs">
                  {IDENTITY.targetGoal}
                </p>

                <div className="mt-3 flex items-center gap-1.5 font-[family-name:var(--font-display)] text-[11px] text-[#e5a97c] lg:mt-4 lg:gap-2 lg:text-xs">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#ef5530]" />
                  <span>{IDENTITY.location}</span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5 lg:mt-4 lg:gap-2">
                  <a
                    href={IDENTITY.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-medium transition hover:bg-[#ef5530] lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <GitHubIcon className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={IDENTITY.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-medium transition hover:bg-[#ef5530] lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <LinkedInIcon className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={IDENTITY.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-medium transition hover:bg-[#ef5530] lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <InstagramIcon className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                    <span>Instagram</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-track-managed="true"
                  data-track-label="Email Copy"
                  data-track-event="email_copy"
                  className="mt-2 flex w-full items-center justify-between rounded-xl bg-[#fff4d8] px-3 py-2 font-mono text-[10px] font-semibold text-[#160504] transition hover:bg-[#fcecd3] active:scale-[0.98] lg:mt-2.5 lg:px-3.5 lg:py-2.5 lg:text-[11px] cursor-pointer"
                >
                  <span className="truncate">{IDENTITY.email}</span>
                  {copiedEmail ? (
                    <Check className="h-3 w-3 shrink-0 text-[#731e17] lg:h-3.5 lg:w-3.5" />
                  ) : (
                    <Copy className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                  )}
                </button>

                {onOpenResume ? (
                  <button
                    type="button"
                    onClick={onOpenResume}
                    data-track-managed="true"
                    data-track-label="Resume/CV"
                    data-track-event="resume_open"
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#ef5530]/60 bg-[#ef5530] px-3 py-2 font-[family-name:var(--font-display)] text-[10.5px] font-bold uppercase tracking-[0.05em] text-[#fff4d8] transition hover:bg-[#ff6944] active:scale-[0.98] lg:gap-2 lg:px-3.5 lg:py-2.5 lg:text-xs lg:tracking-[0.06em] cursor-pointer"
                  >
                    <FileText className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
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
                    className="animate-badge-float mt-1.5 h-7 w-7 shrink-0 text-[#fff4d8] md:h-8 md:w-8 lg:mt-2 lg:h-11 lg:w-11"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div data-gsap-pop className="mt-4 border-t border-current/25 pt-4 lg:mt-6 lg:pt-5">
                <p className="max-w-2xl text-sm leading-relaxed font-medium md:text-[14.5px] lg:text-lg">
                  {IDENTITY.narrative}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-2 font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.05em] lg:mt-4 lg:gap-2.5 lg:text-[11px]">
                  <span
                    data-gsap-pill
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#120403] px-3 py-1.5 leading-none text-[#fff4d8] lg:px-3.5"
                  >
                    <Cpu className="h-3 w-3 shrink-0 text-[#ef5530] lg:h-3.5 lg:w-3.5" />
                    Software + Verilog RTL / RISC-V
                  </span>
                  <span
                    data-gsap-pill
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4d8] px-3 py-1.5 leading-none font-semibold text-[#160504] lg:px-3.5"
                  >
                    <GraduationCap className="h-3 w-3 shrink-0 text-[#731e17] lg:h-3.5 lg:w-3.5" />
                    {IDENTITY.availability}
                  </span>
                </div>
              </div>

              {/* Education Timeline Cards (compact proportion on mobile & desktop) */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 md:gap-3 lg:mt-7 lg:gap-4">
                {EDUCATION.map((edu, idx) => (
                  <div key={edu.id} data-gsap-pop className="h-full">
                    <div className="h-full rounded-2xl border border-[#160504]/25 bg-[#fff4d8] p-2.5 text-[#160504] shadow-lg transition-transform duration-200 hover:-translate-y-1 active:scale-[0.985] md:p-3 lg:p-4">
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
                      <span className="font-[family-name:var(--font-display)] text-[9.5px] font-semibold text-[#731e17] lg:text-[11px]">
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

                    <ul className="mt-1.5 space-y-1 text-[10px] leading-[1.3] opacity-90 md:mt-2 lg:mt-2.5 lg:space-y-1.5 lg:text-xs lg:leading-snug">
                      {edu.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5 sm:gap-2">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#ef5530] sm:mt-1.5 sm:h-1.5 sm:w-1.5" />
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
                <span className="inline-flex items-center gap-2 rounded-full bg-[#120403] px-3 py-1 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#fff4d8] lg:px-4 lg:py-1.5 lg:text-xs">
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
                      className={cn(
                        "group block h-full rounded-2xl border p-3 text-[#fff4d8] shadow-xl transition-all duration-200 hover:-translate-y-1.5 hover:rotate-0 hover:border-[#ef5530] active:scale-[0.98] lg:p-4",
                        proj.isFlagship
                          ? "border-2 border-[#ef5530] bg-gradient-to-br from-[#1b0504] via-[#120403] to-[#2e0b08]"
                          : cn(
                              "border-[#160504]/25 bg-[#120403]",
                              idx % 2 === 0 ? "-rotate-[0.7deg]" : "rotate-[0.7deg]",
                            ),
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-display)] text-[9px] font-semibold tracking-[0.06em] lg:text-[10px]">
                        <span
                          className={
                            proj.isFlagship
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
                    </a>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 border-t border-current/25 pt-5 sm:grid-cols-2 md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-6 lg:gap-6 lg:pl-8">
                <div data-gsap-pop>
                  <p className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.08em] text-[#731e17] lg:text-xs">
                    Flagship Cloud to 3D WebGL
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed font-medium md:text-[13px] lg:mt-2 lg:text-base">
                    Led by AttendX (React 19, Firebase Cloud, Gemini Vision AI &amp; Android Capacitor) alongside a 120 Hz Three.js driving simulator, AI workspace, and FinTech EMI analytics.
                  </p>
                </div>
                <div data-gsap-pop>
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
                <span className="border-b-2 border-[#731e17] pb-0.5">
                  Python, C++, C, SQL, TypeScript &amp; Verilog RTL
                </span>{" "}
                — click any technology card below to inspect where it powers real shipped projects.
              </p>
              <div className="mt-2.5 overflow-hidden rounded-xl bg-[#120403] px-3 py-2 font-mono text-[11px] text-[#fff4d8] lg:mt-3 lg:px-4 lg:py-2.5 lg:text-xs">
                <div key={selectedLogo.id} className="animate-ui-rise">
                  <span className="font-bold text-[#ef5530]">
                    {selectedLogo.name}
                  </span>{" "}
                  · {selectedLogo.category} → {selectedLogo.projectsNote}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Photo 3 Exact Replacement: GSAP Scroll-Velocity & Draggable Tech Logo Strip */}
        <div className="relative z-10 border-t border-current/25 bg-[#731e17] pt-6 pb-12 sm:pt-7 sm:pb-14 lg:pb-20">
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
                    onClick={() => setSelectedLogoId(item.id)}
                    className={cn(
                      "group flex h-[120px] w-[120px] shrink-0 flex-col items-center justify-between rounded-2xl border p-3 text-center transition-all duration-200 hover:-translate-y-1.5 hover:scale-[1.03] active:scale-[0.97] cursor-pointer md:h-[132px] md:w-[132px] md:p-3.5 lg:h-[154px] lg:w-[154px] lg:p-4",
                      isSelected
                        ? "border-[#fff4d8] bg-[#ef5530] text-[#fff4d8] shadow-xl"
                        : "border-[#fff4d8]/20 bg-[#120403] text-[#fff4d8] hover:border-[#e5a97c]",
                    )}
                  >
                    <span className="font-[family-name:var(--font-display)] text-[9.5px] font-medium uppercase tracking-[0.06em] opacity-80 lg:text-[10px]">
                      {item.category}
                    </span>
                    <TechLogoMark
                      id={item.id}
                      className="h-10 w-10 transition-transform duration-300 group-hover:scale-110 md:h-11 md:w-11 lg:h-14 lg:w-14"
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
                  <span className="animate-badge-float font-condensed text-4xl text-[#ef5530] md:text-5xl lg:text-6xl">
                    *
                  </span>
                </div>
              </div>

              <p data-gsap-pop className="mt-4 max-w-md text-sm leading-relaxed opacity-90 md:text-[14.5px] lg:mt-6 lg:text-lg">
                Verifiable first-semester engineering output — backed by deployed URLs, public GitHub repositories, automated Node checks, and official credentials.
              </p>

              <div data-gsap-pill className="mt-4 inline-flex items-center gap-2 rounded-full border border-current/25 px-3 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] lg:mt-6 lg:px-4 lg:py-2 lg:text-xs">
                <Award className="h-3.5 w-3.5 text-[#ef5530] lg:h-4 lg:w-4" />
                <span>Every Claim Backed by Proof</span>
              </div>
            </div>

            <div className="relative md:col-span-7 md:border-l md:border-current/20 md:pl-6 lg:pl-10">
              <svg
                viewBox="0 0 400 400"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 opacity-75 md:h-[340px] md:w-[340px] lg:h-[420px] lg:w-[420px]"
                aria-hidden="true"
              >
                <path
                  d="M45 55 L355 345"
                  stroke="#ef5530"
                  strokeWidth="34"
                  strokeLinecap="round"
                />
                <path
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
                    <article className="group flex h-full min-h-[124px] flex-col justify-between rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-2.5 text-[#fff4d8] shadow-2xl transition-all duration-200 hover:-translate-y-1.5 hover:border-[#ef5530] active:scale-[0.98] md:min-h-[144px] md:p-3.5 lg:min-h-[168px] lg:p-5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#e5a97c] lg:text-sm">
                        {item.num}
                      </span>
                      <span className="truncate rounded-full bg-[#731e17] px-2 py-0.5 font-[family-name:var(--font-display)] text-[8.5px] font-semibold uppercase tracking-[0.04em] text-[#fff4d8] lg:px-2.5 lg:text-[10px]">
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
