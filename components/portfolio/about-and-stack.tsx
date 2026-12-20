"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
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

  // 3D interactive pointer tilt for the Developer Pass card
  const passRawX = useMotionValue(0);
  const passRawY = useMotionValue(0);
  const passTiltX = useSpring(passRawX, { stiffness: 180, damping: 20 });
  const passTiltY = useSpring(passRawY, { stiffness: 180, damping: 20 });

  const aboutRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress: aboutProgress } = useScroll({
    target: aboutRef,
    offset: ["start end", "end start"],
  });
  const ringRotate = useTransform(aboutProgress, [0, 1], [-24, 48]);
  const passY = useTransform(aboutProgress, [0, 1], [34, -30]);
  const passRotate = useTransform(aboutProgress, [0, 1], [-5, 1.5]);

  const stackRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ["start end", "end start"],
  });
  const liveBuildsX = useTransform(stackProgress, [0, 1], [-24, 24]);
  const techHeaderX = useTransform(stackProgress, [0, 1], [20, -20]);

  const milestonesRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress: milestonesProgress } = useScroll({
    target: milestonesRef,
    offset: ["start end", "end start"],
  });
  const crossRotate = useTransform(milestonesProgress, [0, 1], [-22, 22]);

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
    passRawY.set((px - 0.5) * 14);
    passRawX.set(-(py - 0.5) * 14);
    e.currentTarget.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    e.currentTarget.dataset.glare = "1";
  };

  const handlePassPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    passRawX.set(0);
    passRawY.set(0);
    e.currentTarget.dataset.glare = "0";
  };

  return (
    <>
      {/* SECTION 2: Slanted Coral Band (ARCA "GALLERISTS AND MAKERS" + Path Draw + 3D Pass Tilt) */}
      <section
        ref={aboutRef}
        id="about"
        className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-about-bg)] text-[var(--band-about-fg)] pt-9 pb-11 sm:pt-11 sm:pb-12 lg:pt-28 lg:pb-32"
      >
        <TechBandBackdrop variant="about" />
        <div className="relative z-10 mx-auto max-w-[1640px] px-3 sm:px-4 lg:px-10">
          <div className="grid gap-4 md:grid-cols-12 md:items-center md:gap-4 lg:gap-10">
            {/* Left: Self-Drawing Rotating Circle + Big Instagram-DP Portrait + 3D Developer Pass */}
            <div
              className="relative flex flex-col items-center justify-center gap-3 md:col-span-5 lg:gap-6"
              style={{ perspective: "1100px" }}
            >
              <motion.svg
                style={{ rotate: ringRotate }}
                viewBox="0 0 360 360"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 opacity-85 md:h-[268px] md:w-[268px] lg:h-[430px] lg:w-[430px]"
                aria-hidden="true"
              >
                <motion.circle
                  cx="180"
                  cy="180"
                  r="146"
                  fill="none"
                  stroke="#731e17"
                  strokeWidth="26"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 0.92 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.circle
                  cx="180"
                  cy="180"
                  r="164"
                  fill="none"
                  stroke="#fff4d8"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                  strokeDasharray="8 12"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 1.4, delay: 0.15 }}
                />
              </motion.svg>

              {/* Big Circular Instagram-DP Style Portrait */}
              <div data-gsap-pop className="relative z-20">
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 220, damping: 20 }}
                  className="flex flex-col items-center"
                >
                <div className="relative rounded-full p-[4px] shadow-[0_24px_54px_rgba(22,5,4,0.48)]">
                  <div
                    aria-hidden="true"
                    className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#ef5530,#fff4d8,#731e17,#e5a97c,#ef5530)]"
                  />
                  <div className="relative rounded-full bg-[#120403] p-1 lg:p-1.5">
                    <div className="h-32 w-32 overflow-hidden rounded-full ring-2 ring-[#fff4d8]/25 md:h-36 md:w-36 lg:h-52 lg:w-52">
                      <img
                        src="/images/shaurya-avatar.jpg"
                        alt="Shaurya Bhatia circular portrait"
                        width={384}
                        height={384}
                        className="h-full w-full rounded-full object-cover object-center select-none"
                      />
                    </div>
                  </div>
                </div>
                <span className="animate-badge-float -mt-3.5 relative z-10 inline-flex items-center gap-1.5 rounded-full border border-[#fff4d8]/35 bg-[#120403] px-3 py-1 font-[family-name:var(--font-display)] text-[9.5px] font-bold uppercase leading-none tracking-[0.06em] text-[#fff4d8] shadow-lg lg:-mt-4 lg:px-3.5 lg:py-1.5 lg:text-[10px] lg:tracking-[0.08em]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#ef5530]" />
                  <span>Shaurya Bhatia · CSE ’30</span>
                </span>
                </motion.div>
              </div>

              <div data-gsap-pop className="relative z-10 w-full max-w-[310px] md:max-w-[295px] lg:max-w-[360px]">
                <motion.div
                  style={{
                    y: passY,
                    rotate: passRotate,
                    rotateX: passTiltX,
                    rotateY: passTiltY,
                    transformStyle: "preserve-3d",
                  }}
                  onPointerMove={handlePassPointerMove}
                  onPointerLeave={handlePassPointerLeave}
                  whileHover={{ scale: 1.025 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 220, damping: 20 }}
                  className="w-full overflow-hidden rounded-3xl border-2 border-[#160504] bg-[#120403] p-3.5 text-[#fff4d8] shadow-[8px_10px_0px_#731e17] lg:p-6 lg:shadow-[14px_16px_0px_#731e17]"
                >
                  <div className="holo-card-glare" aria-hidden="true" />
                  <div className="flex items-center justify-between border-b border-[#fff4d8]/15 pb-2 lg:pb-3">
                    <span className="font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e5a97c] lg:tracking-[0.16em]">
                      DEVELOPER PASS · ’30
                    </span>
                    <span className="animate-badge-float rounded-full bg-[#ef5530] px-2 py-0.5 font-[family-name:var(--font-display)] text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#fff4d8] lg:px-2.5 lg:text-[10px]">
                      GOOGLE STEP
                    </span>
                  </div>

                <div className="mt-2.5 flex items-start justify-between gap-2 lg:mt-4 lg:gap-3">
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight lg:text-2xl">
                      {IDENTITY.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium text-[#e5a97c] lg:text-xs">
                      B.Tech CSE Core · Bennett University
                    </p>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] font-condensed text-base text-[#fff4d8] lg:h-11 lg:w-11 lg:text-xl">
                    SB
                  </div>
                </div>

                <p className="mt-2 text-[11.5px] leading-snug text-[#fcecd3]/88 lg:mt-3 lg:text-xs lg:leading-relaxed">
                  {IDENTITY.targetGoal}
                </p>

                <div className="mt-2.5 flex items-center gap-1.5 font-[family-name:var(--font-display)] text-[11px] text-[#e5a97c] lg:mt-4 lg:gap-2 lg:text-xs">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#ef5530]" />
                  <span>{IDENTITY.location}</span>
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-1.5 lg:mt-4 lg:gap-2">
                  <a
                    href={IDENTITY.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-semibold transition hover:bg-[#ef5530] lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <GitHubIcon className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={IDENTITY.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-semibold transition hover:bg-[#ef5530] lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <LinkedInIcon className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={IDENTITY.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-1.5 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-semibold transition hover:bg-[#ef5530] lg:gap-1.5 lg:px-2 lg:py-2 lg:text-xs"
                  >
                    <InstagramIcon className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                    <span>Instagram</span>
                  </a>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCopyEmail}
                  data-track-managed="true"
                  data-track-label="Email Copy"
                  data-track-event="email_copy"
                  className="mt-2 flex w-full items-center justify-between rounded-xl bg-[#fff4d8] px-3 py-2 font-mono text-[10.5px] font-semibold text-[#160504] transition hover:bg-[#fcecd3] lg:mt-2.5 lg:px-3.5 lg:py-2.5 lg:text-[11px] cursor-pointer"
                >
                  <span className="truncate">{IDENTITY.email}</span>
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#731e17]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                  )}
                </motion.button>

                {onOpenResume ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={onOpenResume}
                    data-track-managed="true"
                    data-track-label="Resume/CV"
                    data-track-event="resume_open"
                    className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#ef5530]/60 bg-[#ef5530] px-3 py-2 font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.05em] text-[#fff4d8] transition hover:bg-[#ff6944] lg:mt-2 lg:gap-2 lg:px-3.5 lg:py-2.5 lg:text-xs lg:tracking-[0.06em] cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open Printable Resume (PDF)</span>
                  </motion.button>
                ) : null}
                </motion.div>
              </div>
            </div>

            {/* Right: Giant Condensed Header + Narrative + Education Timeline */}
            <div className="md:col-span-7">
              <div className="overflow-hidden">
                <div data-gsap-heading className="flex items-start gap-2">
                  <h2 className="font-condensed text-[clamp(2.45rem,6.4vw,6.8rem)] uppercase tracking-tight leading-[0.86]">
                    SOFTWARE &amp;
                    <br />
                    SYSTEMS BUILDER
                  </h2>
                  <Sparkles
                    className="animate-badge-float mt-1 h-6 w-6 shrink-0 text-[#fff4d8] md:h-7 md:w-7 lg:mt-2 lg:h-11 lg:w-11"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div data-gsap-pop className="mt-3 border-t border-current/25 pt-3 lg:mt-6 lg:pt-5">
                <p className="max-w-2xl text-[13.5px] leading-snug font-medium md:text-[14px] lg:text-lg lg:leading-relaxed">
                  {IDENTITY.narrative}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.05em] lg:mt-4 lg:gap-2.5 lg:text-[11px]">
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
              <div className="mt-3.5 grid grid-cols-2 gap-2.5 lg:mt-7 lg:gap-4">
                {EDUCATION.map((edu, idx) => (
                  <div key={edu.id} data-gsap-pop className="h-full">
                    <motion.div
                      whileHover={{ y: -5, scale: 1.01 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 220, damping: 20 }}
                      className="h-full rounded-2xl border border-[#160504]/25 bg-[#fff4d8] p-2.5 text-[#160504] shadow-lg md:p-3 lg:p-4"
                    >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 font-[family-name:var(--font-display)] text-[9px] font-bold uppercase leading-none tracking-[0.04em] lg:px-2.5 lg:py-1 lg:text-[10px]",
                          idx === 0
                            ? "bg-[#ef5530] text-[#fff4d8]"
                            : "bg-[#731e17] text-[#fff4d8]",
                        )}
                      >
                        {edu.status}
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-[10px] font-semibold text-[#731e17] lg:text-[11px]">
                        {edu.period}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-[13.5px] leading-tight font-bold lg:mt-2.5 lg:text-base">
                      {edu.institution}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-snug font-semibold text-[#731e17] lg:text-xs">
                      {edu.degree}
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-sans)] text-[10px] leading-snug opacity-80 lg:text-[11px]">
                      {edu.department} · {edu.location}
                    </p>

                    <ul className="mt-1.5 space-y-1 text-[10.5px] leading-[1.3] opacity-95 lg:mt-2.5 lg:space-y-1.5 lg:text-xs lg:leading-snug">
                      {edu.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5 sm:gap-2">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#ef5530] sm:mt-1.5 sm:h-1.5 sm:w-1.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Slanted Citrus Peach Band ("THE PASS" + "DIRECT SUPPORT" + Photo 3 Tech Logo Strip) */}
      <section
        ref={stackRef}
        id="stack"
        className="slant-band-reverse tech-surface relative overflow-hidden bg-[var(--band-stack-bg)] text-[var(--band-stack-fg)] pt-9 pb-0 sm:pt-11 lg:pt-24"
      >
        <TechBandBackdrop variant="stack" />
        <div className="relative z-10 mx-auto max-w-[1640px] px-3 sm:px-4 lg:px-10">
          {/* Upper ARCA "THE PASS" layout -> LIVE BUILDS with opposing scroll drift */}
          <div className="border-b border-current/25 pb-6 sm:pb-7 lg:pb-16">
            <div className="flex flex-wrap items-baseline justify-between gap-2.5">
              <div data-gsap-heading>
                <motion.h2
                  style={{ x: liveBuildsX }}
                  className="font-condensed text-[clamp(2.9rem,9.5vw,9.5rem)] uppercase tracking-tight leading-[0.84]"
                >
                  LIVE BUILDS
                </motion.h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#120403] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#fff4d8] lg:px-4 lg:py-1.5 lg:text-xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef5530] opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef5530]" />
                </span>
                4 Production Web Deployments
              </span>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-12 md:items-center md:gap-4 lg:mt-8 lg:gap-6">
              <div className="grid grid-cols-2 gap-2.5 md:col-span-6 lg:gap-3">
                {FEATURED_PROJECTS.map((proj, idx) => (
                  <div
                    key={proj.id}
                    data-gsap-pop
                    className={cn("h-full", idx % 2 === 1 ? "sm:translate-y-2 lg:translate-y-3" : "")}
                  >
                    <motion.a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ rotate: idx % 2 === 0 ? -0.7 : 0.7 }}
                      whileHover={{ y: -7, rotate: 0, scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 230, damping: 20 }}
                      className="group block h-full rounded-2xl border border-[#160504]/25 bg-[#120403] p-3 text-[#fff4d8] shadow-xl hover:border-[#ef5530] lg:p-4"
                    >
                      <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-display)] text-[9.5px] font-semibold tracking-[0.05em] text-[#e5a97c] lg:text-[10px]">
                        <span>{proj.badge}</span>
                        <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          ↗
                        </span>
                      </div>
                      <div className="mt-1 font-[family-name:var(--font-display)] text-[14.5px] font-bold md:text-[15.5px] lg:mt-2 lg:text-lg">
                        {proj.shortTitle}
                      </div>
                      <div className="mt-0.5 font-[family-name:var(--font-sans)] text-[10.5px] text-[#fcecd3]/85 lg:mt-1 lg:text-[11px]">
                        {proj.cardMetric}
                      </div>
                    </motion.a>
                  </div>
                ))}
              </div>

              <div className="grid gap-3.5 border-t border-current/25 pt-4 sm:grid-cols-2 md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-5 lg:gap-6 lg:pl-8">
                <div data-gsap-pop>
                  <p className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.08em] text-[#731e17] lg:text-xs">
                    From WebGL to FinTech
                  </p>
                  <p className="mt-1 text-[12.5px] leading-snug font-medium md:text-[13px] lg:mt-2 lg:text-base lg:leading-relaxed">
                    Every featured build runs live in production — from a 120 Hz Three.js coastal driving simulator with automated Node verification suites to Gemini Vision productivity tooling and zero-tracking Indian EMI analytics.
                  </p>
                </div>
                <div data-gsap-pop>
                  <p className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.08em] text-[#731e17] lg:text-xs">
                    Built From Scratch
                  </p>
                  <p className="mt-1 text-[12.5px] leading-snug font-medium md:text-[13px] lg:mt-2 lg:text-base lg:leading-relaxed">
                    Zero boilerplate clutter: clean vanilla ES modules, React 19 + TypeScript, normalized MySQL schemas, Python expert systems, and RTL Verilog foundations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Lower ARCA "DIRECT SUPPORT" split header -> LANGUAGES & TECH */}
          <div className="grid gap-4 py-5 md:grid-cols-12 md:items-end md:py-6 lg:gap-6 lg:py-14">
            <div data-gsap-heading className="md:col-span-7">
              <motion.h2
                style={{ x: techHeaderX }}
                className="font-condensed text-[clamp(2.6rem,8.4vw,7.5rem)] uppercase tracking-tight leading-[0.86]"
              >
                LANGUAGES &amp; TECH
              </motion.h2>
            </div>

            <div data-gsap-pop className="md:col-span-5 md:border-l md:border-current/25 md:pl-5 lg:pl-8">
              <p className="text-[13.5px] leading-snug font-semibold md:text-[14.5px] lg:text-xl lg:leading-relaxed">
                <span className="border-b-2 border-[#731e17] pb-0.5">
                  Python, C++, C, SQL, TypeScript &amp; Verilog RTL
                </span>{" "}
                — click any technology card below to inspect where it powers real shipped projects.
              </p>
              <div className="mt-2 overflow-hidden rounded-xl bg-[#120403] px-3 py-2 font-mono text-[11px] text-[#fff4d8] lg:mt-3 lg:px-4 lg:py-2.5 lg:text-xs">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedLogo.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                  >
                    <span className="font-bold text-[#ef5530]">
                      {selectedLogo.name}
                    </span>{" "}
                    · {selectedLogo.category} → {selectedLogo.projectsNote}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Photo 3 Exact Replacement: GSAP Scroll-Velocity & Draggable Tech Logo Strip */}
        <div className="relative z-10 border-t border-current/25 bg-[#731e17] pt-4 pb-9 sm:pt-5 sm:pb-10 lg:pt-7 lg:pb-20">
          <div className="touch-pan-y select-none overflow-hidden cursor-grab active:cursor-grabbing">
            <div
              data-gsap-marquee
              className="flex w-max items-stretch gap-2.5 px-3 will-change-transform lg:gap-4 lg:px-4"
            >
              {[...LANGUAGE_LOGOS, ...LANGUAGE_LOGOS].map((item, idx) => {
                const isSelected = selectedLogoId === item.id;
                return (
                  <motion.button
                    key={`${item.id}-${idx}`}
                    type="button"
                    whileHover={{ y: -8, scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 280, damping: 20 }}
                    onClick={() => setSelectedLogoId(item.id)}
                    className={cn(
                      "group flex h-[112px] w-[112px] shrink-0 flex-col items-center justify-between rounded-2xl border p-2.5 text-center transition-colors cursor-pointer md:h-[118px] md:w-[118px] md:p-3 lg:h-[154px] lg:w-[154px] lg:p-4",
                      isSelected
                        ? "border-[#fff4d8] bg-[#ef5530] text-[#fff4d8] shadow-xl"
                        : "border-[#fff4d8]/20 bg-[#120403] text-[#fff4d8] hover:border-[#e5a97c]",
                    )}
                  >
                    <span className="font-[family-name:var(--font-display)] text-[9.5px] font-medium uppercase tracking-[0.05em] opacity-85 lg:text-[10px]">
                      {item.category}
                    </span>
                    <TechLogoMark
                      id={item.id}
                      className="h-10 w-10 transition-transform duration-300 group-hover:scale-110 md:h-11 md:w-11 lg:h-14 lg:w-14"
                    />
                    <span className="font-[family-name:var(--font-display)] text-[12px] font-bold tracking-tight lg:text-sm">
                      {item.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Slanted Deep Burgundy Band (ARCA "SIMPLIFY*" + Self-Drawing Rotating X + 2x2 Grid) */}
      <section
        ref={milestonesRef}
        id="milestones"
        className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-milestones-bg)] text-[var(--band-milestones-fg)] pt-9 pb-11 sm:pt-11 sm:pb-12 lg:pt-24 lg:pb-28"
      >
        <TechBandBackdrop variant="milestones" />
        <div className="relative z-10 mx-auto max-w-[1640px] px-3 sm:px-4 lg:px-10">
          <div className="grid gap-4 md:grid-cols-12 md:items-center md:gap-4 lg:gap-10">
            <div className="md:col-span-5">
              <div className="overflow-hidden">
                <div data-gsap-heading className="flex items-start gap-2">
                  <h2 className="font-condensed text-[clamp(2.6rem,7.2vw,7.4rem)] uppercase tracking-tight leading-[0.86]">
                    MILESTONES
                  </h2>
                  <span className="animate-badge-float font-condensed text-4xl text-[#ef5530] lg:text-6xl">
                    *
                  </span>
                </div>
              </div>

              <p data-gsap-pop className="mt-3 max-w-md text-[13.5px] leading-snug opacity-95 md:text-[14px] lg:mt-6 lg:text-lg lg:leading-relaxed">
                Verifiable first-semester engineering output — backed by deployed URLs, public GitHub repositories, automated Node checks, and official credentials.
              </p>

              <div data-gsap-pill className="mt-3 inline-flex items-center gap-2 rounded-full border border-current/25 px-3 py-1.5 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] lg:mt-6 lg:px-4 lg:py-2 lg:text-xs">
                <Award className="h-3.5 w-3.5 text-[#ef5530] lg:h-4 lg:w-4" />
                <span>Every Claim Backed by Proof</span>
              </div>
            </div>

            <div className="relative md:col-span-7 md:border-l md:border-current/20 md:pl-5 lg:pl-10">
              <motion.svg
                style={{ rotate: crossRotate }}
                viewBox="0 0 400 400"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 opacity-75 md:h-[280px] md:w-[280px] lg:h-[420px] lg:w-[420px]"
                aria-hidden="true"
              >
                <motion.path
                  d="M45 55 L355 345"
                  stroke="#ef5530"
                  strokeWidth="34"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M345 45 L55 355"
                  stroke="#ef5530"
                  strokeWidth="34"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
              </motion.svg>

              <div className="relative z-10 grid grid-cols-2 gap-2.5 lg:gap-4">
                {ACHIEVEMENTS.map((item, idx) => (
                  <div
                    key={item.id}
                    data-gsap-pop
                    className={cn(
                      "h-full",
                      idx % 2 === 1 ? "translate-y-1.5 lg:translate-y-4" : "",
                    )}
                  >
                    <motion.article
                      whileHover={{ y: -6, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 220, damping: 20 }}
                      className="group flex h-full min-h-[118px] flex-col justify-between rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-2.5 text-[#fff4d8] shadow-2xl transition-colors hover:border-[#ef5530] md:min-h-[132px] md:p-3 lg:min-h-[168px] lg:p-5"
                    >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#e5a97c] lg:text-sm">
                        {item.num}
                      </span>
                      <span className="truncate rounded-full bg-[#731e17] px-2 py-0.5 font-[family-name:var(--font-display)] text-[9px] font-semibold uppercase tracking-[0.04em] text-[#fff4d8] lg:px-2.5 lg:text-[10px]">
                        {item.metric}
                      </span>
                    </div>

                    <div className="mt-1.5 lg:mt-3">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="font-[family-name:var(--font-display)] text-[13.5px] leading-tight font-bold tracking-tight md:text-[14px] lg:text-lg">
                          {item.title}
                        </h3>
                        <Rocket className="h-3.5 w-3.5 shrink-0 text-[#ef5530] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 lg:h-4 lg:w-4" />
                      </div>
                      <p className="mt-1 text-[11px] leading-[1.32] text-[#fcecd3]/88 md:text-[11.5px] lg:mt-1.5 lg:text-xs lg:leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    </motion.article>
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
