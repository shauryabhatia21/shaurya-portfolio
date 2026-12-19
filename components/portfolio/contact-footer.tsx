"use client";

import * as React from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  TechLogoMark,
} from "@/components/portfolio/brand-icons";
import { StarPortalFrame } from "@/components/portfolio/star-portal-frame";
import { Magnetic } from "@/components/ui/magnetic";
import { ShaderActionButton } from "@/components/ui/shader-action-button";
import {
  getOrCreateSessionId,
  getStoredAttribution,
  trackClick,
} from "@/lib/client-tracker";
import { IDENTITY } from "@/lib/portfolio-data";

export function ContactFooterSection({
  onOpenResume,
}: {
  onOpenResume?: () => void;
}) {
  const [copied, setCopied] = React.useState(false);
  const [senderName, setSenderName] = React.useState("");
  const [contactInfo, setContactInfo] = React.useState("");
  const [companyInfo, setCompanyInfo] = React.useState("");
  const [noteText, setNoteText] = React.useState("");
  const [honeypotWebsite, setHoneypotWebsite] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitStatus, setSubmitStatus] = React.useState<
    | { kind: "idle" }
    | { kind: "success"; message: string }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [noteCopied, setNoteCopied] = React.useState(false);
  const [hideFloatingCta, setHideFloatingCta] = React.useState(false);
  const footerRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const wordmarkScale = useTransform(footerProgress, [0, 1], [0.92, 1]);

  React.useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setHideFloatingCta(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleCopy = async () => {
    trackClick({
      eventName: "email_copy",
      targetLabel: "Email Copy",
      section: "Contact",
    });
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${IDENTITY.email}`;
    }
  };

  const handleOpenComposeMail = () => {
    trackClick({
      eventName: "email_compose",
      targetLabel: "Email Send",
      targetUrl: `mailto:${IDENTITY.email}`,
      section: "Contact",
    });
    const subject = encodeURIComponent(
      `Portfolio Inquiry from ${senderName.trim() || "Recruiter / Collaborator"}`,
    );
    const lines = [
      senderName.trim() ? `From: ${senderName.trim()}` : "",
      companyInfo.trim() ? `Company / Role: ${companyInfo.trim()}` : "",
      contactInfo.trim() ? `Contact: ${contactInfo.trim()}` : "",
      "",
      noteText.trim() ||
        "Hi Shaurya,\n\nI reviewed your portfolio and would like to connect regarding software engineering internship opportunities.",
    ]
      .filter((line, idx, arr) => line !== "" || (idx > 0 && arr[idx - 1] !== ""))
      .join("\n");
    window.location.href = `mailto:${IDENTITY.email}?subject=${subject}&body=${encodeURIComponent(lines)}`;
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const name = senderName.trim();
    const contact = contactInfo.trim();
    const company = companyInfo.trim();
    const note = noteText.trim();

    if (!name || contact.length < 2 || note.length < 2) {
      setSubmitStatus({
        kind: "error",
        message:
          "Please fill in your name, email or @instagram handle, and a short note.",
      });
      return;
    }

    setSubmitting(true);
    setSubmitStatus({ kind: "idle" });

    try {
      const attr = getStoredAttribution();
      const sessionId = getOrCreateSessionId();
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          company: company || undefined,
          note,
          website: honeypotWebsite || undefined,
          sessionId,
          refTag: attr.refTag ?? undefined,
          utmSource: attr.utmSource ?? undefined,
          utmMedium: attr.utmMedium ?? undefined,
          utmCampaign: attr.utmCampaign ?? undefined,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setSubmitStatus({
          kind: "error",
          message:
            data?.error ||
            "Could not deliver note right now. Please use Compose Email or Copy Formatted Note below.",
        });
        return;
      }

      setSubmitStatus({
        kind: "success",
        message:
          "Note delivered directly to Shaurya! You can also keep a copy or send via email below.",
      });
      setSenderName("");
      setContactInfo("");
      setCompanyInfo("");
      setNoteText("");
    } catch {
      setSubmitStatus({
        kind: "error",
        message:
          "Network error while sending note. Please use Compose Email or Copy Formatted Note below.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPitch = async () => {
    const formatted = [
      `To: ${IDENTITY.email}`,
      `From: ${senderName.trim() || "Recruiter"}`,
      contactInfo.trim() ? `Contact: ${contactInfo.trim()}` : "",
      companyInfo.trim() ? `Company / Role: ${companyInfo.trim()}` : "",
      `Message: ${noteText.trim() || "Interested in connecting with Shaurya Bhatia."}`,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(formatted);
      setNoteCopied(true);
      window.setTimeout(() => setNoteCopied(false), 2200);
    } catch {
      handleCopy();
    }
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="slant-band-reverse relative overflow-hidden bg-[var(--band-footer-bg)] text-[var(--band-footer-fg)] pt-16 pb-12 sm:pt-24"
    >
      <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-10">
        {/* ARCA "SHOW Us" Split Layout + Contact CTAs */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-4 lg:block">
              <div className="relative inline-block">
                <h2 className="font-condensed text-[clamp(4.4rem,13vw,10.5rem)] uppercase tracking-tight leading-[0.82] text-[#fff4d8]">
                  CONNECT
                </h2>
                <motion.span
                  initial={{ opacity: 1, scale: 0.9, rotate: -6 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: -3 }}
                  animate={{ y: [0, -5, 0] }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                    scale: { type: "spring", stiffness: 220, damping: 16 },
                  }}
                  className="font-script-accent absolute top-2 right-4 text-4xl font-bold text-[#ef5530] sm:text-6xl"
                >
                  Now
                </motion.span>
              </div>

              {/* Circular Founder Lockup: full prominent badge on 980px view, compact on desktop column */}
              <div className="mt-2 inline-flex items-center gap-4 rounded-full border border-[#fff4d8]/25 bg-[#120403]/90 py-2 pr-6 pl-2 shadow-xl lg:mt-5 lg:gap-3.5 lg:py-1.5 lg:pr-4 lg:pl-1.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-[#ef5530] sm:h-16 sm:w-16 lg:h-12 lg:w-12">
                  <img
                    src="/images/shaurya-avatar.jpg"
                    alt="Shaurya Bhatia"
                    width={96}
                    height={96}
                    className="h-full w-full rounded-full object-cover object-center"
                  />
                </div>
                <div>
                  <div className="font-[family-name:var(--font-display)] text-base font-bold text-[#fff4d8] sm:text-lg lg:text-sm">
                    {IDENTITY.name}
                  </div>
                  <div className="font-[family-name:var(--font-display)] text-xs font-medium text-[#e5a97c] sm:text-sm lg:text-[11px]">
                    B.Tech CSE Core ’30 · Bennett University
                  </div>
                </div>
              </div>
            </div>

            {/* Tech Tiles: full-width 6-column row below lg so 980px phone view uses whole page width */}
            <div className="mt-6 grid grid-cols-6 gap-3 sm:gap-4 lg:mt-5 lg:flex lg:flex-wrap lg:items-center lg:gap-3">
              {["python", "cpp", "sql", "typescript", "threejs", "verilog"].map(
                (id, idx) => (
                  <motion.div
                    key={id}
                    initial={{ opacity: 1, y: 10, rotate: idx % 2 === 0 ? -3 : 3 }}
                    whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                    whileHover={{ y: -5, scale: 1.08 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{ type: "spring", stiffness: 220, damping: 18, delay: idx * 0.05 }}
                    className="flex h-16 w-full items-center justify-center rounded-2xl border border-[#fff4d8]/25 bg-[#120403] p-3 shadow-lg sm:h-20 sm:p-3.5 lg:h-14 lg:w-14 lg:rounded-xl lg:p-2.5"
                  >
                    <TechLogoMark id={id} className="h-10 w-10 sm:h-12 sm:w-12 lg:h-9 lg:w-9" />
                  </motion.div>
                ),
              )}
            </div>

            <div className="mt-6 w-full space-y-3.5 lg:max-w-md lg:space-y-3">
              <StarPortalFrame />
              {onOpenResume ? (
                <button
                  type="button"
                  onClick={onOpenResume}
                  data-track-managed="true"
                  data-track-label="Resume/CV"
                  data-track-event="resume_open"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[#fff4d8]/30 bg-[#120403] px-5 py-4 font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-[0.06em] text-[#fff4d8] transition hover:border-[#ef5530] hover:bg-[#ef5530] lg:rounded-xl lg:px-4 lg:py-2.5 lg:text-xs cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>Open Printable ATS Resume (PDF)</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6 lg:border-l lg:border-[#fff4d8]/20 lg:pl-10">
            <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.14em] text-[#e5a97c]">
              Open to Google STEP, SWE Internships &amp; Collaborations
            </p>
            <p className="max-w-xl text-base leading-relaxed text-[#fcecd3]/90 sm:text-lg">
              Ready to contribute to software systems, interactive web/3D products, AI/data workflows, and hardware-aware CS teams across Noida, Greater Noida, or hybrid setups.
            </p>

            <div className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xs font-medium text-[#e5a97c]">
              <MapPin className="h-4 w-4 text-[#ef5530]" />
              <span>{IDENTITY.location}</span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              data-track-managed="true"
              data-track-label="Email Copy"
              data-track-event="email_copy"
              className="flex w-full items-center justify-between rounded-2xl border border-[#fff4d8]/25 bg-[#120403] px-5 py-4 text-left transition hover:border-[#ef5530] cursor-pointer"
            >
              <div>
                <div className="font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#e5a97c]">
                  Primary Email (Click to Copy)
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-[#fff4d8] sm:text-base">
                  {IDENTITY.email}
                </div>
              </div>
              {copied ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ef5530] px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-[#fff4d8]">
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </span>
              ) : (
                <Copy className="h-4 w-4 text-[#e5a97c]" />
              )}
            </button>

            {/* Direct Lead Capture Form + Mailto / Copy Fallbacks */}
            <form
              onSubmit={handleSubmitLead}
              className="relative space-y-2.5 rounded-2xl border border-[#fff4d8]/20 bg-[#120403]/90 p-4"
            >
              <div className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#e5a97c]">
                Quick Note to Shaurya
              </div>

              <input
                type="text"
                name="website"
                value={honeypotWebsite}
                onChange={(e) => setHoneypotWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Your name"
                  className="w-full rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3.5 py-2 text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/45 focus:border-[#ef5530] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Your email or @instagram handle"
                  aria-label="Your email or @instagram handle"
                  className="w-full rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3.5 py-2 text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/45 focus:border-[#ef5530] focus:outline-none"
                />
              </div>

              <input
                type="text"
                maxLength={120}
                value={companyInfo}
                onChange={(e) => setCompanyInfo(e.target.value)}
                placeholder="Company / role (optional)"
                aria-label="Company or role (optional)"
                className="w-full rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3.5 py-2 text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/45 focus:border-[#ef5530] focus:outline-none"
              />

              <textarea
                rows={2}
                required
                maxLength={2000}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write a brief internship / project note..."
                aria-label="Message note"
                className="w-full resize-none rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3.5 py-2 text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/45 focus:border-[#ef5530] focus:outline-none"
              />

              {submitStatus.kind === "success" ? (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-3 py-2 text-xs text-emerald-100"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{submitStatus.message}</span>
                </div>
              ) : null}

              {submitStatus.kind === "error" ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#ef5530]/60 bg-[#731e17]/70 px-3 py-2 text-xs text-[#fff4d8]"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ef5530]" />
                  <span>{submitStatus.message}</span>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#ef5530] px-3 font-[family-name:var(--font-display)] text-[10.5px] font-bold text-[#fff4d8] transition hover:bg-[#ff6944] disabled:cursor-not-allowed disabled:opacity-60 sm:h-9 sm:flex-none sm:gap-1.5 sm:px-4 sm:text-xs cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3 w-3 shrink-0 animate-spin sm:h-3.5 sm:w-3.5" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                      <span>Send Note</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleOpenComposeMail}
                  data-track-managed="true"
                  data-track-label="Email Send"
                  data-track-event="email_compose"
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#fff4d8]/25 bg-transparent px-3 font-[family-name:var(--font-display)] text-[10.5px] font-semibold text-[#fcecd3] transition hover:border-[#ef5530] sm:h-9 sm:flex-none sm:gap-1.5 sm:px-4 sm:text-xs cursor-pointer"
                >
                  <Mail className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                  <span>Compose Email</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPitch}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#fff4d8]/25 bg-transparent px-3 font-[family-name:var(--font-display)] text-[10.5px] font-semibold text-[#fcecd3] transition hover:border-[#ef5530] sm:h-9 sm:flex-none sm:gap-1.5 sm:px-4 sm:text-xs cursor-pointer"
                >
                  {noteCopied ? (
                    <>
                      <Check className="h-3 w-3 shrink-0 text-[#ef5530] sm:h-3.5 sm:w-3.5" />
                      <span>Note Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                      <span>Copy Formatted Note</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Primary Contact CTA Row: ALWAYS single row on phone, tablet & desktop */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={`mailto:${IDENTITY.email}`}
                  variant="cream"
                  useWebGL
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] sm:h-12 sm:px-3 sm:text-xs"
                >
                  <Mail className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                  <span>Send Email</span>
                </ShaderActionButton>
              </Magnetic>

              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={IDENTITY.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="dark"
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] sm:h-12 sm:px-3 sm:text-xs"
                >
                  <GitHubIcon className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                  <span>GitHub</span>
                </ShaderActionButton>
              </Magnetic>

              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={IDENTITY.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="dark"
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] sm:h-12 sm:px-3 sm:text-xs"
                >
                  <LinkedInIcon className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                  <span>LinkedIn</span>
                </ShaderActionButton>
              </Magnetic>

              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={IDENTITY.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="dark"
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] sm:h-12 sm:px-3 sm:text-xs"
                >
                  <InstagramIcon className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                  <span>Instagram</span>
                </ShaderActionButton>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* Giant AURELLO-Style Full-Width Cream Wordmark */}
        <div className="mt-14 border-t border-[#fff4d8]/20 pt-8 text-center">
          <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e5a97c]">
            SOFTWARE SYSTEMS · 3D WEBGL · AI &amp; DATA · VERILOG RTL
          </p>
          <motion.div
            style={{ scale: wordmarkScale }}
            className="mt-2 font-condensed text-[clamp(3.2rem,14vw,12rem)] uppercase tracking-[-0.02em] leading-[0.84] text-[#fff4d8] select-none"
          >
            SHAURYA BHATIA
          </motion.div>
        </div>

        {/* Bottom Architectural Metadata + BACK TO TOP Circle (AURELLO + ARCA Footer) */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#fff4d8]/20 pt-6 font-[family-name:var(--font-display)] text-xs text-[#fcecd3]/85 md:flex-row">
          <div>
            <div>2026 © {IDENTITY.name}</div>
            <div className="text-[11px] text-[#e5a97c]">
              {IDENTITY.email} · Bennett University CSE Core ’30
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 uppercase">
            <a href="#about" className="hover:text-[#ef5530]">
              About
            </a>
            <a href="#stack" className="hover:text-[#ef5530]">
              Stack
            </a>
            <a href="#credentials" className="hover:text-[#ef5530]">
              Certs
            </a>
            <a href="#directory" className="hover:text-[#ef5530]">
              Projects
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={IDENTITY.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#fff4d8]/25 bg-[#120403] text-[#fff4d8] transition hover:bg-[#ef5530]"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
            <a
              href={IDENTITY.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#fff4d8]/25 bg-[#120403] text-[#fff4d8] transition hover:bg-[#ef5530]"
            >
              <LinkedInIcon className="h-4 w-4" />
            </a>
            <a
              href={IDENTITY.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#fff4d8]/25 bg-[#120403] text-[#fff4d8] transition hover:bg-[#ef5530]"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <Magnetic strength={0.3}>
              <a
                href="#hero"
                className="group inline-flex items-center gap-2 pl-2 font-semibold text-[#fff4d8] hover:text-[#ef5530]"
              >
                <span>BACK TO TOP</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#fff4d8]/40 transition-transform duration-300 group-hover:-translate-y-1 group-hover:border-[#ef5530]">
                  <ArrowUp className="h-4 w-4" />
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* Subtle Floating Quick Action like ARCA's bottom-right "Get a Pass" box on lg+, hides over footer */}
      <AnimatePresence>
        {!hideFloatingCta ? (
          <motion.a
            key="floating-dir-cta"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            whileHover={{ y: -3, scale: 1.03 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            href="#directory"
            className="fixed right-4 bottom-4 z-30 hidden items-center gap-3 rounded-xl border border-[#fff4d8]/30 bg-[#120403]/95 px-4 py-2.5 font-[family-name:var(--font-display)] text-xs font-semibold text-[#fff4d8] shadow-2xl backdrop-blur-md transition-colors hover:bg-[#ef5530] xl:inline-flex"
          >
            <span>Browse Directory</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </motion.a>
        ) : null}
      </AnimatePresence>
    </footer>
  );
}
