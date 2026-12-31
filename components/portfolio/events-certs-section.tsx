"use client";

import * as React from "react";
import {
  BadgeCheck,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { LinkedInIcon } from "@/components/portfolio/brand-icons";
import { TechBandBackdrop } from "@/components/portfolio/tech-backdrop";
import { ShaderActionButton } from "@/components/ui/shader-action-button";
import {
  handleSpotlightLeave,
  handleSpotlightMove,
} from "@/lib/interaction-utils";
import { CERTIFICATIONS, HACKATHONS_EVENTS } from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

export function EventsAndCredentialsSection() {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopyCredential = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore restricted clipboard
    }
  };

  return (
    <section
      id="credentials"
      className="slant-band-reverse tech-surface relative overflow-hidden bg-[var(--band-certs-bg)] text-[var(--band-certs-fg)] pt-14 pb-16 sm:pt-20 sm:pb-22 lg:pt-24 lg:pb-28"
    >
      <TechBandBackdrop variant="credentials" />
      <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-5 lg:px-10">
        {/* Giant ARCA "ENDORSEMENTS" Header -> CREDENTIALS */}
        <div className="relative">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div data-gsap-heading>
              <h2 className="font-condensed text-[clamp(3rem,10.5vw,10rem)] uppercase tracking-tight leading-[0.84]">
                CREDENTIALS
              </h2>
            </div>

            <span
              data-gsap-badge
              className="badge-glint animate-badge-float inline-flex items-center gap-1.5 rounded-full bg-[#ef5530] px-3 py-1 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#fff4d8] lg:gap-2 lg:px-4 lg:py-1.5 lg:text-xs"
            >
              <ShieldCheck className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
              4 Independently Verifiable Certificates
            </span>
          </div>

          {/* Editorial Cards Grid (stable alignment across phones & desktop) */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3 lg:mt-8 lg:gap-5">
            {CERTIFICATIONS.map((cert, idx) => (
              <div key={cert.id} data-gsap-pop className="h-full">
                <article
                  className={cn(
                    "group/cert cert-foil-sheen relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#160504] bg-[#fff4d8] p-2.5 text-[#160504] shadow-[5px_7px_0px_#731e17] transition-all duration-200 hover:-translate-y-2 hover:rotate-0 hover:shadow-[10px_12px_0px_#731e17] active:scale-[0.985] md:p-3 lg:p-4 lg:shadow-[8px_10px_0px_#731e17]",
                    idx % 2 === 0 ? "-rotate-[0.8deg]" : "rotate-[0.8deg]",
                  )}
                >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -bottom-4 h-16 w-16 rounded-full border-2 border-dashed border-[#731e17]/15 transition-transform duration-500 group-hover/cert:rotate-45 group-hover/cert:border-[#ef5530]/35"
                />
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#731e17] px-2 py-0.5 font-[family-name:var(--font-display)] text-[8.5px] font-semibold uppercase tracking-[0.05em] text-[#fff4d8] transition-transform duration-200 group-hover/cert:scale-105 lg:px-2.5 lg:text-[10px]">
                      <BadgeCheck className="h-2.5 w-2.5 text-[#e5a97c] transition-transform duration-200 group-hover/cert:scale-110 group-hover/cert:rotate-12 lg:h-3 lg:w-3" />
                      {cert.issued}
                    </span>

                    {cert.credentialId ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyCredential(cert.id, cert.credentialId!)
                        }
                        title="Copy Credential ID"
                        className={cn(
                          "animate-tap-ring inline-flex max-w-full items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[8px] font-bold transition hover:border-[#ef5530] active:scale-95 md:text-[8.5px] lg:px-2.5 lg:text-[10px] cursor-pointer",
                          copiedId === cert.id
                            ? "border-[#ef5530] bg-[#ef5530] text-[#fff4d8]"
                            : "border-[#160504]/25 bg-[#fcecd3] text-[#160504]",
                        )}
                      >
                        <span className="truncate">
                          {cert.credentialLabel}: {cert.credentialId}
                        </span>
                        {copiedId === cert.id ? (
                          <Check className="animate-pop-check h-2.5 w-2.5 shrink-0 text-[#fff4d8] lg:h-3 lg:w-3" />
                        ) : (
                          <Copy className="h-2.5 w-2.5 shrink-0 opacity-60 lg:h-3 lg:w-3" />
                        )}
                      </button>
                    ) : null}
                  </div>

                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-[12.5px] leading-tight font-bold tracking-tight md:mt-2.5 md:text-[13.5px] lg:mt-3 lg:text-base">
                    {cert.title}
                  </h3>
                  <p className="mt-0.5 text-[10px] leading-snug font-bold text-[#731e17] lg:text-xs">
                    {cert.issuer}
                    {cert.issuerDetail ? (
                      <span className="font-normal text-[#160504]/75">
                        {" "}
                        · {cert.issuerDetail}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1.5 text-[10px] leading-[1.35] opacity-85 md:text-[10.5px] lg:mt-2 lg:text-xs lg:leading-relaxed">
                    {cert.focus}
                  </p>
                </div>

                <div className="mt-2.5 border-t border-[#160504]/15 pt-2 lg:mt-3.5 lg:pt-2.5">
                  <a
                    href={cert.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link inline-flex items-center gap-1 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.05em] text-[#ef5530] lg:gap-1.5 lg:text-xs"
                  >
                    <span className="link-underline">Verify Certificate</span>
                    <ExternalLink className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 lg:h-3.5 lg:w-3.5" />
                  </a>
                </div>
              </article>
              </div>
            ))}
          </div>
        </div>

        {/* Hackathons & Tech Events Sub-section */}
        <div id="events" className="relative mt-12 pt-10 lg:mt-20 lg:pt-12">
          <span
            data-gsap-line
            className="absolute top-0 right-0 left-0 h-px origin-left bg-current/20"
            aria-hidden="true"
          />
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 lg:mb-8">
            <div data-gsap-heading>
              <p
                data-gsap-scrub-x
                className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.14em] text-[#ef5530] lg:text-xs"
              >
                Community &amp; Campus Sprints
              </p>
              <h2 className="mt-1 font-condensed text-[clamp(2.3rem,5.5vw,5rem)] uppercase tracking-tight leading-[0.9]">
                HACKATHONS &amp; TECH EVENTS
              </h2>
            </div>
            <span
              data-gsap-badge
              className="font-[family-name:var(--font-display)] text-[11px] font-medium uppercase tracking-[0.06em] opacity-80 lg:text-xs"
            >
              Verified with LinkedIn Activity Proof
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
            {HACKATHONS_EVENTS.map((event) => (
              <div key={event.id} data-gsap-pop className="h-full">
                <article
                  onPointerMove={handleSpotlightMove}
                  onPointerLeave={handleSpotlightLeave}
                  className="group/event relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#160504]/25 bg-[#120403] p-3.5 text-[#fff4d8] shadow-xl transition-all duration-200 hover:-translate-y-1 hover:border-[#ef5530] active:scale-[0.985] md:p-4 lg:p-5"
                >
                <div className="holo-card-glare" aria-hidden="true" />
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#fff4d8] lg:text-[10px]">
                      <Calendar className="h-3 w-3 transition-transform duration-200 group-hover/event:scale-110" />
                      {event.date}
                    </span>
                    <span className="inline-flex items-center gap-1 font-[family-name:var(--font-display)] text-[10.5px] font-medium text-[#e5a97c] lg:text-xs">
                      <MapPin className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover/event:-translate-y-0.5 lg:h-3.5 lg:w-3.5" />
                      {event.venue}
                    </span>
                  </div>

                  <h3 className="link-underline mt-2 inline-block font-[family-name:var(--font-display)] text-base leading-tight font-bold md:mt-2.5 md:text-lg lg:mt-3 lg:text-xl">
                    {event.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#e5a97c] lg:text-sm">
                    Host: {event.host}
                  </p>

                  <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-[#fff4d8]/15 bg-[#731e17]/60 px-2.5 py-1 text-[10.5px] text-[#fff4d8] transition-all duration-200 group-hover/event:translate-x-0.5 group-hover/event:border-[#ef5530]/40 lg:mt-2.5 lg:px-3 lg:py-1.5 lg:text-xs">
                    <Users className="h-3 w-3 shrink-0 text-[#ef5530] transition-transform duration-200 group-hover/event:scale-110 lg:h-3.5 lg:w-3.5" />
                    <span>{event.roleOrTheme}</span>
                  </div>

                  <ul
                    data-gsap-list
                    className="mt-2.5 space-y-1 text-[11px] leading-[1.36] text-[#fcecd3]/90 lg:mt-3 lg:space-y-1.5 lg:text-[13px] lg:leading-relaxed"
                  >
                    {event.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530] transition-transform duration-200 group-hover/event:scale-125" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 border-t border-[#fff4d8]/15 pt-2.5 lg:mt-4 lg:pt-3.5">
                  <ShaderActionButton
                    href={event.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="cream"
                    className="h-8 px-3 text-[10.5px] md:h-8.5 md:px-3.5 lg:h-10 lg:px-4 lg:text-xs"
                  >
                    <LinkedInIcon className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
                    <span>Verify LinkedIn Post</span>
                    <ExternalLink className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
                  </ShaderActionButton>
                </div>
              </article>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
