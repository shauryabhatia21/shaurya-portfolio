"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  FileText,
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
import { TechBandBackdrop } from "@/components/portfolio/tech-backdrop";
import { StarPortalFrame } from "@/components/portfolio/star-portal-frame";
import { Magnetic } from "@/components/ui/magnetic";
import { ShaderActionButton } from "@/components/ui/shader-action-button";
import { type ClickOrigin, getClickOrigin } from "@/lib/interaction-utils";
import {
  getOrCreateSessionId,
  getStoredAttribution,
  trackClick,
} from "@/lib/client-tracker";
import { IDENTITY } from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

export function ContactFooterSection({
  onOpenResume,
}: {
  onOpenResume?: (origin?: ClickOrigin) => void;
}) {
  const [copied, setCopied] = React.useState(false);
  const [senderName, setSenderName] = React.useState("");
  const [contactInfo, setContactInfo] = React.useState("");
  const [companyInfo, setCompanyInfo] = React.useState("");
  const [noteText, setNoteText] = React.useState("");
  const [honeypotWebsite, setHoneypotWebsite] = React.useState("");
  const [submitPhase, setSubmitPhase] = React.useState<"idle" | "loading" | "done">("idle");
  const [submitProgress, setSubmitProgress] = React.useState(0);
  const [submitStatus, setSubmitStatus] = React.useState<
    | { kind: "idle" }
    | { kind: "success"; message: string }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [noteCopied, setNoteCopied] = React.useState(false);
  const [hideFloatingCta, setHideFloatingCta] = React.useState(false);
  const [avatarLoaded, setAvatarLoaded] = React.useState(false);
  const [formShake, setFormShake] = React.useState(false);
  const [selectedMiniTile, setSelectedMiniTile] = React.useState<string | null>(null);
  const [miniTileTick, setMiniTileTick] = React.useState(0);
  const footerRef = React.useRef<HTMLElement>(null);
  const avatarImgRef = React.useRef<HTMLImageElement>(null);
  const progressRafRef = React.useRef(0);
  const resetTimerRef = React.useRef(0);
  const shakeTimerRef = React.useRef(0);
  const isNoteReady =
    senderName.trim().length >= 2 &&
    contactInfo.trim().length >= 2 &&
    noteText.trim().length >= 2;

  React.useEffect(() => {
    const img = avatarImgRef.current;
    if (img?.complete && img.naturalWidth > 0) setAvatarLoaded(true);
    return () => {
      if (progressRafRef.current) cancelAnimationFrame(progressRafRef.current);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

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
    if (submitPhase === "loading") return;

    const name = senderName.trim();
    const contact = contactInfo.trim();
    const company = companyInfo.trim();
    const note = noteText.trim();

    if (!name || contact.length < 2 || note.length < 2) {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      setFormShake(false);
      requestAnimationFrame(() => setFormShake(true));
      shakeTimerRef.current = window.setTimeout(() => setFormShake(false), 450);
      setSubmitStatus({
        kind: "error",
        message:
          "Please fill in your name, email or @instagram handle, and a short note.",
      });
      return;
    }

    if (progressRafRef.current) cancelAnimationFrame(progressRafRef.current);
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);

    setSubmitPhase("loading");
    setSubmitProgress(8);
    setSubmitStatus({ kind: "idle" });

    // Drive smooth asymptotic button-to-progress fill while request runs
    const startMs = performance.now();
    const advanceProgress = () => {
      const elapsed = performance.now() - startMs;
      const pct = Math.min(88, Math.round(8 + 80 * (1 - Math.exp(-elapsed / 420))));
      setSubmitProgress(pct);
      if (pct < 88) {
        progressRafRef.current = requestAnimationFrame(advanceProgress);
      } else {
        progressRafRef.current = 0;
      }
    };
    progressRafRef.current = requestAnimationFrame(advanceProgress);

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

      if (progressRafRef.current) {
        cancelAnimationFrame(progressRafRef.current);
        progressRafRef.current = 0;
      }

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setSubmitPhase("idle");
        setSubmitProgress(0);
        setSubmitStatus({
          kind: "error",
          message:
            data?.error ||
            "Could not deliver note right now. Please use Compose Email or Copy Formatted Note below.",
        });
        return;
      }

      setSubmitProgress(100);
      setSubmitPhase("done");
      setSubmitStatus({
        kind: "success",
        message:
          "Note delivered directly to Shaurya! You can also keep a copy or send via email below.",
      });
      setSenderName("");
      setContactInfo("");
      setCompanyInfo("");
      setNoteText("");

      resetTimerRef.current = window.setTimeout(() => {
        setSubmitPhase("idle");
        setSubmitProgress(0);
      }, 950);
    } catch {
      if (progressRafRef.current) {
        cancelAnimationFrame(progressRafRef.current);
        progressRafRef.current = 0;
      }
      setSubmitPhase("idle");
      setSubmitProgress(0);
      setSubmitStatus({
        kind: "error",
        message:
          "Network error while sending note. Please use Compose Email or Copy Formatted Note below.",
      });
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
      className="slant-band-reverse tech-surface relative overflow-hidden bg-[var(--band-footer-bg)] text-[var(--band-footer-fg)] pt-14 pb-28 sm:pt-20 lg:pt-24 lg:pb-12"
    >
      <TechBandBackdrop variant="contact" />
      <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-5 lg:px-10">
        {/* ARCA "SHOW Us" Split Layout + Contact CTAs */}
        <div className="grid gap-6 md:grid-cols-12 md:items-center md:gap-6 lg:gap-10">
          <div className="relative md:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-4 md:block">
              <div data-gsap-heading className="relative inline-block pr-10 md:pr-12">
                <h2 className="font-condensed text-[clamp(3.8rem,10.5vw,10.5rem)] uppercase tracking-tight leading-[0.82] text-[#fff4d8]">
                  CONNECT
                </h2>
                <span
                  data-gsap-script
                  className="animate-badge-float font-script-accent absolute -top-2 right-0 -rotate-6 cursor-default text-3xl font-bold text-[#ef5530] transition-transform duration-200 hover:rotate-0 hover:scale-110 md:-top-2.5 md:text-4xl lg:-top-3 lg:text-6xl"
                >
                  Now
                </span>
              </div>

              {/* Circular Founder Lockup matching desktop column scale on 980px+ */}
              <div
                data-gsap-pop
                className="mt-2 inline-flex items-center gap-3 rounded-full border border-[#fff4d8]/25 bg-[#120403]/90 py-1.5 pr-4 pl-1.5 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ef5530]/60 md:mt-4 md:gap-3 lg:mt-5 lg:gap-3.5 lg:pr-5"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#1e0806] ring-2 ring-[#ef5530] md:h-11 md:w-11 lg:h-12 lg:w-12">
                  <div
                    aria-hidden="true"
                    className={`skeleton-shimmer pointer-events-none absolute inset-0 z-10 rounded-full transition-opacity duration-350 ease-out ${
                      avatarLoaded ? "opacity-0" : "opacity-100"
                    }`}
                  />
                  <img
                    ref={avatarImgRef}
                    src="/images/shaurya-avatar.jpg"
                    alt="Shaurya Bhatia"
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                    onLoad={() => setAvatarLoaded(true)}
                    className={`relative z-0 h-full w-full rounded-full object-cover object-center transition-opacity duration-350 ease-out ${
                      avatarLoaded ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </div>
                <div>
                  <div className="font-[family-name:var(--font-display)] text-sm font-bold text-[#fff4d8] md:text-[13px] lg:text-sm">
                    {IDENTITY.name}
                  </div>
                  <div className="font-[family-name:var(--font-display)] text-[11px] font-medium text-[#e5a97c] md:text-[10.5px] lg:text-[11px]">
                    B.Tech CSE Core ’30 · Bennett University
                  </div>
                </div>
              </div>
            </div>

            {/* Tech Tiles: 1 clean row across 980px+ & phone */}
            <div className="mt-5 grid grid-cols-6 gap-2 md:mt-4 md:flex md:flex-wrap md:items-center md:gap-2.5 lg:mt-5 lg:gap-3">
              {["python", "cpp", "sql", "typescript", "threejs", "verilog"].map(
                (id, idx) => {
                  const isActive = selectedMiniTile === id;
                  return (
                    <div key={id} data-gsap-pill>
                      <button
                        type="button"
                        data-tile-active={isActive ? "true" : "false"}
                        aria-label={`Highlight ${id} stack icon`}
                        onClick={() => {
                          setSelectedMiniTile(id);
                          setMiniTileTick((t) => t + 1);
                        }}
                        className={cn(
                          "group/tile flex h-12 w-full items-center justify-center rounded-xl border p-2 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:border-[#ef5530] active:scale-95 md:h-12 md:w-12 md:p-2 lg:h-14 lg:w-14 lg:p-2.5 cursor-pointer",
                          isActive
                            ? "border-[#ef5530] bg-[#731e17] ring-1 ring-[#ef5530]"
                            : "border-[#fff4d8]/25 bg-[#120403]",
                          idx % 2 === 0 ? "-rotate-[1.5deg]" : "rotate-[1.5deg]",
                          isActive && miniTileTick > 0 ? "animate-tile-bounce" : "",
                        )}
                      >
                        <TechLogoMark
                          id={id}
                          className="h-7 w-7 transition-transform duration-200 group-hover/tile:scale-110 group-hover/tile:-rotate-6 md:h-8 md:w-8 lg:h-9 lg:w-9"
                        />
                      </button>
                    </div>
                  );
                },
              )}
            </div>
            {selectedMiniTile ? (
              <div
                key={miniTileTick}
                className="animate-ui-rise mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#ef5530]/40 bg-[#120403] px-3 py-0.5 font-mono text-[10px] text-[#e5a97c]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#ef5530] animate-ping motion-reduce:animate-none" />
                <span>{selectedMiniTile.toUpperCase()} · active focus</span>
              </div>
            ) : null}

            <div
              data-gsap-pop
              className="mt-5 w-full space-y-2.5 md:max-w-sm lg:mt-6 lg:max-w-md lg:space-y-3"
            >
              <StarPortalFrame />
              {onOpenResume ? (
                <button
                  type="button"
                  onClick={(e) => onOpenResume(getClickOrigin(e))}
                  data-track-managed="true"
                  data-track-label="Resume/CV"
                  data-track-event="resume_open"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#fff4d8]/30 bg-[#120403] px-4 py-2.5 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.06em] text-[#fff4d8] transition hover:border-[#ef5530] hover:bg-[#ef5530] cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  <span>Open Printable ATS Resume (PDF)</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="space-y-4 md:col-span-6 md:border-l md:border-[#fff4d8]/20 md:pl-6 lg:space-y-5 lg:pl-10">
            <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e5a97c] lg:text-xs">
              Open to Google STEP, SWE Internships &amp; Collaborations
            </p>
            <p data-gsap-clip className="max-w-xl text-sm leading-relaxed text-[#fcecd3]/90 md:text-[14.5px] lg:text-lg">
              Ready to contribute to software systems, interactive web/3D products, AI/data workflows, and hardware-aware CS teams across Noida, Greater Noida, or hybrid setups.
            </p>

            <div className="group/loc flex items-center gap-2 font-[family-name:var(--font-display)] text-[11px] font-medium text-[#e5a97c] lg:text-xs">
              <MapPin className="h-3.5 w-3.5 text-[#ef5530] transition-transform duration-200 group-hover/loc:-translate-y-0.5 lg:h-4 lg:w-4" />
              <span>{IDENTITY.location}</span>
            </div>

            <button
              type="button"
              data-gsap-pop
              onClick={handleCopy}
              data-track-managed="true"
              data-track-label="Email Copy"
              data-track-event="email_copy"
              className="animate-tap-ring group/copy flex w-full items-center justify-between rounded-2xl border border-[#fff4d8]/25 bg-[#120403] px-4 py-3 text-left transition hover:border-[#ef5530] active:scale-[0.985] lg:px-5 lg:py-4 cursor-pointer"
            >
              <div>
                <div className="font-[family-name:var(--font-display)] text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#e5a97c] lg:text-[10px]">
                  Primary Email (Click to Copy)
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold text-[#fff4d8] md:text-sm lg:text-base">
                  {IDENTITY.email}
                </div>
              </div>
              {copied ? (
                <span className="animate-pop-check inline-flex items-center gap-1 rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[11px] font-bold text-[#fff4d8] lg:px-3 lg:py-1 lg:text-xs">
                  <Check className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
                  Copied
                </span>
              ) : (
                <Copy className="h-4 w-4 text-[#e5a97c] transition-transform duration-200 group-hover/copy:scale-110 group-hover/copy:rotate-6" />
              )}
            </button>

            {/* Direct Lead Capture Form + Mailto / Copy Fallbacks */}
            <form
              data-gsap-pop
              noValidate
              onSubmit={handleSubmitLead}
              className={cn(
                "relative space-y-2 rounded-2xl border border-[#fff4d8]/20 bg-[#120403]/90 p-3.5 transition-all duration-200 focus-within:border-[#ef5530]/80 focus-within:shadow-[0_0_28px_-10px_rgba(239,85,48,0.45)] lg:space-y-2.5 lg:p-4",
                formShake && "animate-form-shake",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#e5a97c] lg:text-[11px]">
                  Quick Note to Shaurya
                </div>
                <span
                  key={isNoteReady ? "ready" : "draft"}
                  className={cn(
                    "animate-pop-check inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider",
                    isNoteReady
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                      : "bg-[#fff4d8]/10 text-[#fcecd3]/65 border border-[#fff4d8]/15",
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      isNoteReady ? "bg-emerald-400 animate-pulse motion-reduce:animate-none" : "bg-[#e5a97c]/60",
                    )}
                  />
                  {isNoteReady ? "Ready" : "Drafting"}
                </span>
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
                  className="w-full rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3.5 py-2 text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/45 transition-all duration-150 focus:-translate-y-[1px] focus:border-[#ef5530] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Email or @instagram"
                  aria-label="Your email or @instagram handle"
                  className="w-full rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3 py-2 text-[11px] text-[#fff4d8] placeholder:text-[#fcecd3]/45 transition-all duration-150 focus:-translate-y-[1px] focus:border-[#ef5530] focus:outline-none lg:px-3.5 lg:text-xs"
                />
              </div>

              <input
                type="text"
                maxLength={120}
                value={companyInfo}
                onChange={(e) => setCompanyInfo(e.target.value)}
                placeholder="Company / role (optional)"
                aria-label="Company or role (optional)"
                className="w-full rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3.5 py-2 text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/45 transition-all duration-150 focus:-translate-y-[1px] focus:border-[#ef5530] focus:outline-none"
              />

              <textarea
                rows={2}
                required
                maxLength={2000}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write a brief internship / project note..."
                aria-label="Message note"
                className="w-full resize-none rounded-xl border border-[#fff4d8]/20 bg-[#1e0806] px-3.5 py-2 text-xs text-[#fff4d8] placeholder:text-[#fcecd3]/45 transition-all duration-150 focus:-translate-y-[1px] focus:border-[#ef5530] focus:outline-none"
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

              <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
                <button
                  type="submit"
                  disabled={submitPhase !== "idle"}
                  aria-live="polite"
                  className={cn(
                    "animate-tap-ring group/submit relative inline-flex h-8 min-w-[132px] flex-1 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-full border px-3 font-[family-name:var(--font-display)] text-[10px] font-bold transition-colors duration-300 disabled:cursor-default lg:h-9 lg:min-w-[144px] lg:flex-none lg:gap-1.5 lg:px-4 lg:text-xs cursor-pointer",
                    submitPhase === "idle"
                      ? "border-[#ef5530] bg-[#ef5530] text-[#fff4d8] hover:bg-[#ff6944]"
                      : submitPhase === "loading"
                        ? "border-[#ef5530]/75 bg-[#1e0806] text-[#fff4d8]"
                        : "border-emerald-400/75 bg-[#1e0806] text-[#fff4d8]",
                  )}
                >
                  {/* In-button animated progress sweep */}
                  <span
                    aria-hidden="true"
                    style={{
                      transform: `scaleX(${(submitProgress / 100).toFixed(3)})`,
                      opacity: submitPhase === "idle" ? 0 : 1,
                    }}
                    className={cn(
                      "pointer-events-none absolute inset-0 origin-left transition-transform duration-150 ease-out",
                      submitPhase === "done"
                        ? "bg-gradient-to-r from-emerald-600/85 to-emerald-500/90"
                        : "bg-gradient-to-r from-[#731e17] via-[#ef5530] to-[#ff6944]",
                    )}
                  />
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {submitPhase === "loading" ? (
                      <span className="font-mono">Sending · {submitProgress}%</span>
                    ) : submitPhase === "done" ? (
                      <>
                        <Check className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" />
                        <span>Sent · 100%</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/submit:translate-x-0.5 group-hover/submit:-translate-y-0.5 group-hover/submit:-rotate-12 lg:h-3.5 lg:w-3.5" />
                        <span>Send Note</span>
                      </>
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenComposeMail}
                  data-track-managed="true"
                  data-track-label="Email Send"
                  data-track-event="email_compose"
                  className="group/compose inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#fff4d8]/25 bg-transparent px-2.5 font-[family-name:var(--font-display)] text-[10px] font-semibold text-[#fcecd3] transition hover:border-[#ef5530] active:scale-95 lg:h-9 lg:flex-none lg:gap-1.5 lg:px-4 lg:text-xs cursor-pointer"
                >
                  <Mail className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/compose:-translate-y-0.5 group-hover/compose:-rotate-6 lg:h-3.5 lg:w-3.5" />
                  <span>Compose Email</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPitch}
                  className="group/copynote inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#fff4d8]/25 bg-transparent px-2.5 font-[family-name:var(--font-display)] text-[10px] font-semibold text-[#fcecd3] transition hover:border-[#ef5530] active:scale-95 lg:h-9 lg:flex-none lg:gap-1.5 lg:px-4 lg:text-xs cursor-pointer"
                >
                  {noteCopied ? (
                    <>
                      <Check className="animate-pop-check h-3 w-3 shrink-0 text-[#ef5530] lg:h-3.5 lg:w-3.5" />
                      <span>Note Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/copynote:scale-110 group-hover/copynote:rotate-6 lg:h-3.5 lg:w-3.5" />
                      <span>Copy Formatted Note</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Primary Contact CTA Row: ALWAYS single row on phone, tablet & desktop */}
            <div data-gsap-pop className="grid grid-cols-4 gap-1.5 lg:gap-2.5">
              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={`mailto:${IDENTITY.email}`}
                  variant="cream"
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] md:h-10 md:px-2 md:text-[10.5px] lg:h-12 lg:px-3 lg:text-xs"
                >
                  <Mail className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                  <span>Send Email</span>
                </ShaderActionButton>
              </Magnetic>

              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={IDENTITY.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="dark"
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] md:h-10 md:px-2 md:text-[10.5px] lg:h-12 lg:px-3 lg:text-xs"
                >
                  <GitHubIcon className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                  <span>GitHub</span>
                </ShaderActionButton>
              </Magnetic>

              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={IDENTITY.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="dark"
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] md:h-10 md:px-2 md:text-[10.5px] lg:h-12 lg:px-3 lg:text-xs"
                >
                  <LinkedInIcon className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                  <span>LinkedIn</span>
                </ShaderActionButton>
              </Magnetic>

              <Magnetic className="w-full" strength={0.2}>
                <ShaderActionButton
                  href={IDENTITY.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="dark"
                  className="h-9 w-full whitespace-nowrap px-1.5 text-[9.5px] md:h-10 md:px-2 md:text-[10.5px] lg:h-12 lg:px-3 lg:text-xs"
                >
                  <InstagramIcon className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5 lg:h-4 lg:w-4" />
                  <span>Instagram</span>
                </ShaderActionButton>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* Giant AURELLO-Style Full-Width Cream Wordmark */}
        <div
          data-gsap-scrub-y
          className="mt-10 overflow-hidden border-t border-[#fff4d8]/20 pt-6 text-center will-change-transform lg:mt-14 lg:pt-8"
        >
          <p className="font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e5a97c] lg:text-[11px]">
            SOFTWARE SYSTEMS · 3D WEBGL · AI &amp; DATA · VERILOG RTL
          </p>
          <div
            data-gsap-scrub-scale
            className="mt-2 font-condensed text-[clamp(3.2rem,13.5vw,12rem)] uppercase tracking-[-0.02em] leading-[0.84] text-[#fff4d8] will-change-transform select-none"
          >
            <span className="inline-block transition-transform duration-500 hover:scale-[1.015]">
              SHAURYA BHATIA
            </span>
          </div>
        </div>

        {/* Bottom Architectural Metadata + BACK TO TOP Circle (AURELLO + ARCA Footer) */}
        <div className="relative mt-8 flex flex-col items-center justify-between gap-4 pt-6 font-[family-name:var(--font-display)] text-xs text-[#fcecd3]/85 md:flex-row">
          <span
            data-gsap-line
            className="absolute top-0 right-0 left-0 h-px origin-left bg-[#fff4d8]/20"
            aria-hidden="true"
          />
          <div>
            <div>2026 © {IDENTITY.name}</div>
            <div className="text-[11px] text-[#e5a97c]">
              {IDENTITY.email} · Bennett University CSE Core ’30
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 uppercase">
            <a href="#about" className="link-underline hover:text-[#ef5530]">
              About
            </a>
            <a href="#stack" className="link-underline hover:text-[#ef5530]">
              Stack
            </a>
            <a href="#credentials" className="link-underline hover:text-[#ef5530]">
              Certs
            </a>
            <a href="#directory" className="link-underline hover:text-[#ef5530]">
              Projects
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={IDENTITY.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#fff4d8]/25 bg-[#120403] text-[#fff4d8] transition-all duration-150 hover:-translate-y-1 hover:scale-105 hover:bg-[#ef5530] active:scale-95"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
            <a
              href={IDENTITY.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#fff4d8]/25 bg-[#120403] text-[#fff4d8] transition-all duration-150 hover:-translate-y-1 hover:scale-105 hover:bg-[#ef5530] active:scale-95"
            >
              <LinkedInIcon className="h-4 w-4" />
            </a>
            <a
              href={IDENTITY.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#fff4d8]/25 bg-[#120403] text-[#fff4d8] transition-all duration-150 hover:-translate-y-1 hover:scale-105 hover:bg-[#ef5530] active:scale-95"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <Magnetic strength={0.3}>
              <a
                href="#hero"
                className="group inline-flex items-center gap-2 pl-2 font-semibold text-[#fff4d8] hover:text-[#ef5530]"
              >
                <span data-magnetic-text className="inline-block will-change-transform">
                  BACK TO TOP
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#fff4d8]/40 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:scale-105 group-hover:border-[#ef5530]">
                  <ArrowUp className="h-4 w-4" />
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* Subtle Floating Quick Action like ARCA's bottom-right "Get a Pass" box on lg+, hides over footer */}
      <a
        href="#directory"
        aria-hidden={hideFloatingCta}
        tabIndex={hideFloatingCta ? -1 : 0}
        className={`group/float star-portal-pill fixed right-4 bottom-4 z-30 hidden items-center gap-3 overflow-hidden rounded-xl border border-[#fff4d8]/30 bg-[#120403]/95 px-4 py-2.5 font-[family-name:var(--font-display)] text-xs font-semibold text-[#fff4d8] shadow-2xl backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ef5530] xl:inline-flex ${
          hideFloatingCta
            ? "pointer-events-none translate-y-4 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <span aria-hidden="true" className="star-portal-pill__sheen" />
        <span className="relative z-10">Browse Directory</span>
        <ArrowRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-200 group-hover/float:translate-x-1" />
      </a>
    </footer>
  );
}
