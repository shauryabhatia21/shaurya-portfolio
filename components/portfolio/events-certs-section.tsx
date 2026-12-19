"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "motion/react";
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
import { ShaderActionButton } from "@/components/ui/shader-action-button";
import { CERTIFICATIONS, HACKATHONS_EVENTS } from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

export function EventsAndCredentialsSection() {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const sectionRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const headlineDriftX = useTransform(scrollYProgress, [0, 1], [26, -26]);
  const fanOuterLeft = useTransform(scrollYProgress, [0, 0.55], [-16, 0]);
  const fanOuterRight = useTransform(scrollYProgress, [0, 0.55], [16, 0]);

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
      ref={sectionRef}
      id="credentials"
      className="slant-band-reverse relative overflow-hidden bg-[var(--band-certs-bg)] text-[var(--band-certs-fg)] pt-16 pb-20 sm:pt-24 sm:pb-28"
    >
      <div className="mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-10">
        {/* Giant ARCA "ENDORSEMENTS" Header -> CREDENTIALS */}
        <div className="relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <motion.h2
              style={{ x: headlineDriftX }}
              className="font-condensed text-[clamp(3.2rem,11.5vw,10rem)] uppercase tracking-tight leading-[0.84]"
            >
              CREDENTIALS
            </motion.h2>

            <span
              data-gsap-pulse
              className="inline-flex items-center gap-2 rounded-full bg-[#ef5530] px-4 py-1.5 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em] text-[#fff4d8]"
            >
              <ShieldCheck className="h-4 w-4" />
              4 Independently Verifiable Certificates
            </span>
          </div>

          {/* Editorial Overlapping Cards with scroll-scrubbed fan-out */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-4">
            {CERTIFICATIONS.map((cert, idx) => (
              <motion.article
                key={cert.id}
                style={{
                  x: idx < 2 ? fanOuterLeft : fanOuterRight,
                }}
                initial={{
                  opacity: 1,
                  y: 14,
                  rotate: idx % 2 === 0 ? -2 : 2,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  rotate: idx % 2 === 0 ? -1 : 1,
                }}
                whileHover={{ y: -9, rotate: 0, scale: 1.025 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  type: "spring",
                  stiffness: 205,
                  damping: 22,
                  delay: idx * 0.08,
                }}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border-2 border-[#160504] bg-[#fff4d8] p-2.5 text-[#160504] shadow-[5px_7px_0px_#731e17] sm:p-4 sm:shadow-[8px_10px_0px_#731e17]",
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#731e17] px-2 py-0.5 font-[family-name:var(--font-display)] text-[8.5px] font-semibold uppercase tracking-[0.05em] text-[#fff4d8] sm:px-2.5 sm:text-[10px]">
                      <BadgeCheck className="h-2.5 w-2.5 text-[#e5a97c] sm:h-3 sm:w-3" />
                      {cert.issued}
                    </span>

                    {cert.credentialId ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() =>
                          handleCopyCredential(cert.id, cert.credentialId!)
                        }
                        title="Copy Credential ID"
                        className="inline-flex max-w-full items-center gap-1 rounded-full border border-[#160504]/25 bg-[#fcecd3] px-1.5 py-0.5 font-mono text-[8.5px] font-bold text-[#160504] transition hover:border-[#ef5530] sm:px-2.5 sm:text-[10px] cursor-pointer"
                      >
                        <span className="truncate">
                          {cert.credentialLabel}: {cert.credentialId}
                        </span>
                        {copiedId === cert.id ? (
                          <Check className="h-2.5 w-2.5 shrink-0 text-[#731e17] sm:h-3 sm:w-3" />
                        ) : (
                          <Copy className="h-2.5 w-2.5 shrink-0 opacity-60 sm:h-3 sm:w-3" />
                        )}
                      </motion.button>
                    ) : null}
                  </div>

                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-[13px] leading-tight font-bold tracking-tight sm:mt-3 sm:text-base">
                    {cert.title}
                  </h3>
                  <p className="mt-0.5 text-[10px] leading-snug font-bold text-[#731e17] sm:text-xs">
                    {cert.issuer}
                    {cert.issuerDetail ? (
                      <span className="font-normal text-[#160504]/75">
                        {" "}
                        · {cert.issuerDetail}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1.5 text-[10.5px] leading-[1.35] opacity-85 sm:mt-2 sm:text-xs sm:leading-relaxed">
                    {cert.focus}
                  </p>
                </div>

                <div className="mt-2.5 border-t border-[#160504]/15 pt-2 sm:mt-3.5 sm:pt-2.5">
                  <a
                    href={cert.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link inline-flex items-center gap-1 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.05em] text-[#ef5530] hover:underline sm:gap-1.5 sm:text-xs"
                  >
                    <span>Verify Certificate</span>
                    <ExternalLink className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 sm:h-3.5 sm:w-3.5" />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Hackathons & Tech Events Sub-section */}
        <div id="events" className="mt-16 border-t border-current/20 pt-12 sm:mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.14em] text-[#ef5530]">
                Community &amp; Campus Sprints
              </p>
              <h2 className="mt-1 font-condensed text-[clamp(2.4rem,6vw,5rem)] uppercase tracking-tight leading-[0.9]">
                HACKATHONS &amp; TECH EVENTS
              </h2>
            </div>
            <span className="font-[family-name:var(--font-display)] text-xs font-medium uppercase tracking-[0.06em] opacity-80">
              Verified with LinkedIn Activity Proof
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {HACKATHONS_EVENTS.map((event, idx) => (
              <motion.article
                key={event.id}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -5, scale: 1.01 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 22,
                  delay: idx * 0.1,
                }}
                className="flex flex-col justify-between rounded-2xl border border-[#160504]/25 bg-[#120403] p-3.5 text-[#fff4d8] shadow-xl sm:p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.06em] text-[#fff4d8]">
                      <Calendar className="h-3 w-3" />
                      {event.date}
                    </span>
                    <span className="inline-flex items-center gap-1 font-[family-name:var(--font-display)] text-[11px] font-medium text-[#e5a97c] sm:text-xs">
                      <MapPin className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                      {event.venue}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-[family-name:var(--font-display)] text-base leading-tight font-bold sm:mt-3 sm:text-xl">
                    {event.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#e5a97c] sm:text-sm">
                    Host: {event.host}
                  </p>

                  <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-[#fff4d8]/15 bg-[#731e17]/60 px-2.5 py-1.5 text-[11px] text-[#fff4d8] sm:mt-2.5 sm:px-3 sm:text-xs">
                    <Users className="h-3.5 w-3.5 shrink-0 text-[#ef5530]" />
                    <span>{event.roleOrTheme}</span>
                  </div>

                  <ul className="mt-2.5 space-y-1 text-xs leading-[1.38] text-[#fcecd3]/90 sm:mt-3 sm:space-y-1.5 sm:text-[13px] sm:leading-relaxed">
                    {event.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3.5 border-t border-[#fff4d8]/15 pt-3 sm:mt-4 sm:pt-3.5">
                  <ShaderActionButton
                    href={event.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="cream"
                    className="h-9 px-3.5 text-[11px] sm:h-10 sm:px-4 sm:text-xs"
                  >
                    <LinkedInIcon className="h-3.5 w-3.5" />
                    <span>Verify LinkedIn Post</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </ShaderActionButton>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
