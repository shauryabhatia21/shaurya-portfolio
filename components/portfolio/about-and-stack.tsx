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
        className="slant-band-top relative overflow-hidden bg-[var(--band-about-bg)] text-[var(--band-about-fg)] pt-16 pb-20 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32"
      >
        <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left: Self-Drawing Rotating Circle + Big Instagram-DP Portrait + 3D Developer Pass */}
            <div
              className="relative flex flex-col items-center justify-center gap-6 lg:col-span-5"
              style={{ perspective: "1100px" }}
            >
              <motion.svg
                style={{ rotate: ringRotate }}
                viewBox="0 0 360 360"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 opacity-85 sm:h-[430px] sm:w-[430px]"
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
                  viewport={{ once: true, amount: 0.25 }}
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
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 1.4, delay: 0.15 }}
                />
              </motion.svg>

              {/* Big Circular Instagram-DP Style Portrait */}
              <motion.div
                initial={{ opacity: 1, scale: 0.94, y: 12 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                whileHover={{ scale: 1.04 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
                className="relative z-20 flex flex-col items-center"
              >
                <div className="relative rounded-full p-[4px] shadow-[0_24px_54px_rgba(22,5,4,0.48)]">
                  <div
                    aria-hidden="true"
                    className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#ef5530,#fff4d8,#731e17,#e5a97c,#ef5530)]"
                  />
                  <div className="relative rounded-full bg-[#120403] p-1.5">
                    <div className="h-40 w-40 overflow-hidden rounded-full ring-2 ring-[#fff4d8]/25 sm:h-48 sm:w-48 lg:h-52 lg:w-52">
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
                <span className="-mt-4 relative z-10 inline-flex items-center gap-1.5 rounded-full border border-[#fff4d8]/35 bg-[#120403] px-3.5 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase leading-none tracking-[0.08em] text-[#fff4d8] shadow-lg">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#ef5530]" />
                  <span>Shaurya Bhatia · CSE ’30</span>
                </span>
              </motion.div>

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
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
                className="relative z-10 w-full max-w-[360px] overflow-hidden rounded-3xl border-2 border-[#160504] bg-[#120403] p-5 text-[#fff4d8] shadow-[14px_16px_0px_#731e17] sm:p-6"
              >
                <div className="holo-card-glare" aria-hidden="true" />
                <div className="flex items-center justify-between border-b border-[#fff4d8]/15 pb-3">
                  <span className="font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e5a97c]">
                    DEVELOPER PASS · ’30
                  </span>
                  <span
                    data-gsap-pulse
                    className="rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.06em] text-[#fff4d8]"
                  >
                    GOOGLE STEP
                  </span>
                </div>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
                      {IDENTITY.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#e5a97c]">
                      B.Tech CSE Core · Bennett University
                    </p>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#fff4d8]/25 bg-[#731e17] font-condensed text-xl text-[#fff4d8]">
                    SB
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#fcecd3]/85">
                  {IDENTITY.targetGoal}
                </p>

                <div className="mt-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-xs text-[#e5a97c]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#ef5530]" />
                  <span>{IDENTITY.location}</span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2">
                  <a
                    href={IDENTITY.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-2 py-2 font-[family-name:var(--font-display)] text-[11px] font-medium transition hover:bg-[#ef5530] sm:text-xs"
                  >
                    <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={IDENTITY.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-2 py-2 font-[family-name:var(--font-display)] text-[11px] font-medium transition hover:bg-[#ef5530] sm:text-xs"
                  >
                    <LinkedInIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={IDENTITY.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#fff4d8]/20 bg-[#731e17]/70 px-2 py-2 font-[family-name:var(--font-display)] text-[11px] font-medium transition hover:bg-[#ef5530] sm:text-xs"
                  >
                    <InstagramIcon className="h-3.5 w-3.5 shrink-0" />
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
                  className="mt-2.5 flex w-full items-center justify-between rounded-xl bg-[#fff4d8] px-3.5 py-2.5 font-mono text-[11px] font-semibold text-[#160504] transition hover:bg-[#fcecd3] cursor-pointer"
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
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#ef5530]/60 bg-[#ef5530] px-3.5 py-2.5 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.06em] text-[#fff4d8] transition hover:bg-[#ff6944] cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open Printable Resume (PDF)</span>
                  </motion.button>
                ) : null}
              </motion.div>
            </div>

            {/* Right: Giant Condensed Header + Narrative + Education Timeline */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: 18, opacity: 1 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start gap-2"
                >
                  <h2 className="font-condensed text-[clamp(3rem,8vw,6.8rem)] uppercase tracking-tight leading-[0.86]">
                    SOFTWARE &amp;
                    <br />
                    SYSTEMS BUILDER
                  </h2>
                  <motion.div
                    animate={{ rotate: [0, 14, -10, 0], scale: [1, 1.15, 1] }}
                    transition={{
                      duration: 3.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Sparkles
                      className="mt-2 h-8 w-8 shrink-0 text-[#fff4d8] sm:h-11 sm:w-11"
                      aria-hidden="true"
                    />
                  </motion.div>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 1, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.55, delay: 0.1 }}
                className="mt-6 border-t border-current/25 pt-5"
              >
                <p className="max-w-2xl text-base leading-relaxed font-medium sm:text-lg">
                  {IDENTITY.narrative}
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.05em]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#120403] px-3.5 py-1.5 leading-none text-[#fff4d8]">
                    <Cpu className="h-3.5 w-3.5 shrink-0 text-[#ef5530]" />
                    Software + Verilog RTL / RISC-V
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4d8] px-3.5 py-1.5 leading-none font-semibold text-[#160504]">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#731e17]" />
                    {IDENTITY.availability}
                  </span>
                </div>
              </motion.div>

              {/* Education Timeline Cards (compact proportion on mobile & desktop) */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-4">
                {EDUCATION.map((edu, idx) => (
                  <motion.div
                    key={edu.id}
                    initial={{ opacity: 1, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      type: "spring",
                      stiffness: 210,
                      damping: 22,
                      delay: idx * 0.12,
                    }}
                    whileHover={{ y: -5, scale: 1.01 }}
                    className="rounded-2xl border border-[#160504]/25 bg-[#fff4d8] p-2.5 text-[#160504] shadow-lg sm:p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 font-[family-name:var(--font-display)] text-[8.5px] font-bold uppercase leading-none tracking-[0.05em] sm:px-2.5 sm:py-1 sm:text-[10px]",
                          idx === 0
                            ? "bg-[#ef5530] text-[#fff4d8]"
                            : "bg-[#731e17] text-[#fff4d8]",
                        )}
                      >
                        {edu.status}
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-[9.5px] font-semibold text-[#731e17] sm:text-[11px]">
                        {edu.period}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-[13px] leading-tight font-bold sm:mt-2.5 sm:text-base">
                      {edu.institution}
                    </h3>
                    <p className="mt-0.5 text-[10px] leading-snug font-semibold text-[#731e17] sm:text-xs">
                      {edu.degree}
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-sans)] text-[9.5px] leading-snug opacity-75 sm:text-[11px]">
                      {edu.department} · {edu.location}
                    </p>

                    <ul className="mt-1.5 space-y-1 text-[10px] leading-[1.3] opacity-90 sm:mt-2.5 sm:space-y-1.5 sm:text-xs sm:leading-snug">
                      {edu.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5 sm:gap-2">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#ef5530] sm:mt-1.5 sm:h-1.5 sm:w-1.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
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
        className="slant-band-reverse relative overflow-hidden bg-[var(--band-stack-bg)] text-[var(--band-stack-fg)] pt-16 pb-0 sm:pt-24"
      >
        <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-10">
          {/* Upper ARCA "THE PASS" layout -> LIVE BUILDS with opposing scroll drift */}
          <div className="border-b border-current/25 pb-12 sm:pb-16">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <motion.h2
                style={{ x: liveBuildsX }}
                className="font-condensed text-[clamp(3.2rem,11vw,9.5rem)] uppercase tracking-tight leading-[0.84]"
              >
                LIVE BUILDS
              </motion.h2>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#120403] px-4 py-1.5 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em] text-[#fff4d8]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef5530] opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef5530]" />
                </span>
                4 Production Web Deployments
              </span>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="grid grid-cols-2 gap-3 lg:col-span-6">
                {FEATURED_PROJECTS.map((proj, idx) => (
                  <motion.a
                    key={proj.id}
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{
                      opacity: 1,
                      y: 12,
                      rotate: idx % 2 === 0 ? -1.5 : 1.5,
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      rotate: idx % 2 === 0 ? -0.7 : 0.7,
                    }}
                    whileHover={{ y: -7, rotate: 0, scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      type: "spring",
                      stiffness: 220,
                      damping: 20,
                      delay: idx * 0.06,
                    }}
                    className={cn(
                      "group rounded-2xl border border-[#160504]/25 bg-[#120403] p-4 text-[#fff4d8] shadow-xl hover:border-[#ef5530]",
                      idx % 2 === 1 ? "sm:translate-y-3" : "",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-display)] text-[10px] font-semibold tracking-[0.06em] text-[#e5a97c]">
                      <span>{proj.badge}</span>
                      <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </div>
                    <div className="mt-2 font-[family-name:var(--font-display)] text-base font-bold sm:text-lg">
                      {proj.shortTitle}
                    </div>
                    <div className="mt-1 font-[family-name:var(--font-sans)] text-[11px] text-[#fcecd3]/80">
                      {proj.cardMetric}
                    </div>
                  </motion.a>
                ))}
              </div>

              <div className="grid gap-6 border-t border-current/25 pt-6 sm:grid-cols-2 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <motion.div
                  initial={{ opacity: 1, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.45 }}
                >
                  <p className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.08em] text-[#731e17]">
                    From WebGL to FinTech
                  </p>
                  <p className="mt-2 text-sm leading-relaxed font-medium sm:text-base">
                    Every featured build runs live in production — from a 120 Hz Three.js coastal driving simulator with automated Node verification suites to Gemini Vision productivity tooling and zero-tracking Indian EMI analytics.
                  </p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 1, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.45, delay: 0.1 }}
                >
                  <p className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.08em] text-[#731e17]">
                    Built From Scratch
                  </p>
                  <p className="mt-2 text-sm leading-relaxed font-medium sm:text-base">
                    Zero boilerplate clutter: clean vanilla ES modules, React 19 + TypeScript, normalized MySQL schemas, Python expert systems, and RTL Verilog foundations.
                  </p>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Lower ARCA "DIRECT SUPPORT" split header -> LANGUAGES & TECH */}
          <div className="grid gap-6 py-10 sm:py-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <motion.h2
                style={{ x: techHeaderX }}
                className="font-condensed text-[clamp(3rem,9vw,7.5rem)] uppercase tracking-tight leading-[0.86]"
              >
                LANGUAGES &amp; TECH
              </motion.h2>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-current/25 lg:pl-8">
              <p className="text-base leading-relaxed font-semibold sm:text-xl">
                <span className="border-b-2 border-[#731e17] pb-0.5">
                  Python, C++, C, SQL, TypeScript &amp; Verilog RTL
                </span>{" "}
                — click any technology card below to inspect where it powers real shipped projects.
              </p>
              <div className="mt-3 overflow-hidden rounded-xl bg-[#120403] px-4 py-2.5 font-mono text-xs text-[#fff4d8]">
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
        <div className="relative border-t border-current/25 bg-[#731e17] pt-7 pb-16 sm:pb-20">
          <div className="touch-pan-y select-none overflow-hidden cursor-grab active:cursor-grabbing">
            <div
              data-gsap-marquee
              className="flex w-max items-stretch gap-3.5 px-4 will-change-transform sm:gap-4"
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
                      "group flex h-[132px] w-[132px] shrink-0 flex-col items-center justify-between rounded-2xl border p-3.5 text-center transition-colors cursor-pointer sm:h-[154px] sm:w-[154px] sm:p-4",
                      isSelected
                        ? "border-[#fff4d8] bg-[#ef5530] text-[#fff4d8] shadow-xl"
                        : "border-[#fff4d8]/20 bg-[#120403] text-[#fff4d8] hover:border-[#e5a97c]",
                    )}
                  >
                    <span className="font-[family-name:var(--font-display)] text-[10px] font-medium uppercase tracking-[0.06em] opacity-80">
                      {item.category}
                    </span>
                    <TechLogoMark
                      id={item.id}
                      className="h-12 w-12 transition-transform duration-300 group-hover:scale-110 sm:h-14 sm:w-14"
                    />
                    <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-tight sm:text-sm">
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
        className="slant-band-top relative overflow-hidden bg-[var(--band-milestones-bg)] text-[var(--band-milestones-fg)] pt-16 pb-20 sm:pt-24 sm:pb-28"
      >
        <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden">
                <motion.div
                  initial={{ y: 18, opacity: 1 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start gap-2"
                >
                  <h2 className="font-condensed text-[clamp(3.2rem,9vw,7.4rem)] uppercase tracking-tight leading-[0.86]">
                    MILESTONES
                  </h2>
                  <motion.span
                    animate={{ rotate: [0, 20, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="font-condensed text-5xl text-[#ef5530] sm:text-6xl"
                  >
                    *
                  </motion.span>
                </motion.div>
              </div>

              <p className="mt-6 max-w-md text-base leading-relaxed opacity-90 sm:text-lg">
                Verifiable first-semester engineering output — backed by deployed URLs, public GitHub repositories, automated Node checks, and official credentials.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-current/25 px-4 py-2 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em]">
                <Award className="h-4 w-4 text-[#ef5530]" />
                <span>Every Claim Backed by Proof</span>
              </div>
            </div>

            <div className="relative lg:col-span-7 lg:border-l lg:border-current/20 lg:pl-10">
              <motion.svg
                style={{ rotate: crossRotate }}
                viewBox="0 0 400 400"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 opacity-75 sm:h-[420px] sm:w-[420px]"
                aria-hidden="true"
              >
                <motion.path
                  d="M45 55 L355 345"
                  stroke="#ef5530"
                  strokeWidth="34"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M345 45 L55 355"
                  stroke="#ef5530"
                  strokeWidth="34"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
              </motion.svg>

              <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-4">
                {ACHIEVEMENTS.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 1, y: 14, scale: 0.97 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      type: "spring",
                      stiffness: 210,
                      damping: 22,
                      delay: idx * 0.09,
                    }}
                    className={cn(
                      "group flex min-h-[124px] flex-col justify-between rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-2.5 text-[#fff4d8] shadow-2xl transition-colors hover:border-[#ef5530] sm:min-h-[168px] sm:p-5",
                      idx % 2 === 1 ? "translate-y-2 sm:translate-y-4" : "",
                    )}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#e5a97c] sm:text-sm">
                        {item.num}
                      </span>
                      <span className="truncate rounded-full bg-[#731e17] px-2 py-0.5 font-[family-name:var(--font-display)] text-[8.5px] font-semibold uppercase tracking-[0.04em] text-[#fff4d8] sm:px-2.5 sm:text-[10px]">
                        {item.metric}
                      </span>
                    </div>

                    <div className="mt-2 sm:mt-3">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="font-[family-name:var(--font-display)] text-[13px] leading-tight font-bold tracking-tight sm:text-lg">
                          {item.title}
                        </h3>
                        <Rocket className="h-3.5 w-3.5 shrink-0 text-[#ef5530] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-4 sm:w-4" />
                      </div>
                      <p className="mt-1 text-[10px] leading-[1.32] text-[#fcecd3]/85 sm:mt-1.5 sm:text-xs sm:leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
