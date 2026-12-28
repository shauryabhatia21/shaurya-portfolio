import type {
  AttributionData,
  PortfolioSection,
  TrackClickInput,
  TrackDeviceInput,
  TrackEngagementInput,
  TrackPayload,
} from "./analytics-types";
import { parseAttribution } from "./attribution";
import {
  CERTIFICATIONS,
  ENGINEERING_REPOS,
  FEATURED_PROJECTS,
  HACKATHONS_EVENTS,
  IDENTITY,
} from "./portfolio-data";
import { parseUserAgent } from "./user-agent";

export const SESSION_STORAGE_KEY = "sb_pa_sid";
export const VISITOR_STORAGE_KEY = "sb_pa_vid";
export const ATTRIBUTION_STORAGE_KEY = "sb_pa_attr";

export const SECTION_DOM_MAP: ReadonlyArray<{
  domId: string;
  section: PortfolioSection;
}> = [
  { domId: "hero", section: "Hero" },
  { domId: "about", section: "About" },
  { domId: "stack", section: "Stack" },
  { domId: "milestones", section: "Milestones" },
  { domId: "credentials", section: "Certs" },
  { domId: "directory", section: "Projects" },
  { domId: "contact", section: "Contact" },
];

const FEATURED_LABEL_MAP: Record<string, string> = {
  attendx: "AttendX",
  velora: "VELORA",
  "lifeos-ai": "LifeOS AI",
  "loanemi-pro": "LoanEMI Pro",
  "braj-poshak": "Braj Poshak",
};

export interface StoredAttribution {
  landingPath: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  refTag: string | null;
}

export interface ClickClassificationInput {
  href?: string | null;
  text?: string | null;
  ariaLabel?: string | null;
  trackLabel?: string | null;
  trackEvent?: string | null;
  section?: string | null;
  currentOrigin?: string | null;
}

const memoryStorage = new Map<string, string>();
let liveEngagementSnapshot: TrackEngagementInput = {
  activeTimeMs: 0,
  maxScrollDepth: 0,
  sectionsViewed: [],
};

export function createClientUuid(): string {
  if (
    typeof globalThis !== "undefined" &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  const rand = () =>
    Math.floor((1 + Math.random()) * 0x10000)
      .toString(16)
      .slice(1);
  return `${rand()}${rand()}-${rand()}-4${rand().slice(1)}-8${rand().slice(1)}-${rand()}${rand()}${rand()}`;
}

function readStorage(kind: "session" | "local", key: string): string | null {
  try {
    if (typeof window !== "undefined") {
      const store =
        kind === "session" ? window.sessionStorage : window.localStorage;
      const value = store.getItem(key);
      if (value) return value;
    }
  } catch {
    // Storage disabled or restricted; fall back to in-memory map.
  }
  return memoryStorage.get(`${kind}:${key}`) ?? null;
}

function writeStorage(
  kind: "session" | "local",
  key: string,
  value: string,
): void {
  memoryStorage.set(`${kind}:${key}`, value);
  try {
    if (typeof window !== "undefined") {
      const store =
        kind === "session" ? window.sessionStorage : window.localStorage;
      store.setItem(key, value);
    }
  } catch {
    // Ignore restricted storage.
  }
}

export function getOrCreateSessionId(): string {
  const existing = readStorage("session", SESSION_STORAGE_KEY);
  if (existing) return existing;
  const created = createClientUuid();
  writeStorage("session", SESSION_STORAGE_KEY, created);
  return created;
}

export function getOrCreateVisitorId(): string {
  const existing = readStorage("local", VISITOR_STORAGE_KEY);
  if (existing) return existing;
  const created = createClientUuid();
  writeStorage("local", VISITOR_STORAGE_KEY, created);
  return created;
}

function toStoredAttribution(attr: AttributionData): StoredAttribution {
  return {
    landingPath: attr.landingPath,
    referrer: attr.referrer,
    utmSource: attr.utmSource,
    utmMedium: attr.utmMedium,
    utmCampaign: attr.utmCampaign,
    utmContent: attr.utmContent,
    utmTerm: attr.utmTerm,
    refTag: attr.refTag,
  };
}

function hasAnyCampaignTag(attr: StoredAttribution): boolean {
  return Boolean(
    attr.refTag ||
      attr.utmSource ||
      attr.utmMedium ||
      attr.utmCampaign ||
      attr.utmContent ||
      attr.utmTerm,
  );
}

export function getStoredAttribution(): StoredAttribution {
  const raw = readStorage("session", ATTRIBUTION_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<StoredAttribution>;
      return {
        landingPath: parsed.landingPath || "/",
        referrer: parsed.referrer ?? null,
        utmSource: parsed.utmSource ?? null,
        utmMedium: parsed.utmMedium ?? null,
        utmCampaign: parsed.utmCampaign ?? null,
        utmContent: parsed.utmContent ?? null,
        utmTerm: parsed.utmTerm ?? null,
        refTag: parsed.refTag ?? null,
      };
    } catch {
      // Fall through to fresh capture.
    }
  }
  return captureAndGetAttribution();
}

export function captureAndGetAttribution(): StoredAttribution {
  const search =
    typeof window !== "undefined" ? window.location.search : "";
  const pathname =
    typeof window !== "undefined" ? window.location.pathname : "/";
  const referrer = typeof document !== "undefined" ? document.referrer : "";

  const current = toStoredAttribution(
    parseAttribution(search, pathname, referrer),
  );

  const rawExisting = readStorage("session", ATTRIBUTION_STORAGE_KEY);
  if (rawExisting) {
    try {
      const existing = JSON.parse(rawExisting) as StoredAttribution;
      if (hasAnyCampaignTag(current)) {
        const merged: StoredAttribution = {
          landingPath: existing.landingPath || current.landingPath,
          referrer: existing.referrer ?? current.referrer,
          refTag: current.refTag ?? existing.refTag,
          utmSource: current.utmSource ?? existing.utmSource,
          utmMedium: current.utmMedium ?? existing.utmMedium,
          utmCampaign: current.utmCampaign ?? existing.utmCampaign,
          utmContent: current.utmContent ?? existing.utmContent,
          utmTerm: current.utmTerm ?? existing.utmTerm,
        };
        writeStorage(
          "session",
          ATTRIBUTION_STORAGE_KEY,
          JSON.stringify(merged),
        );
        return merged;
      }
      return existing;
    } catch {
      // Overwrite corrupted stored value.
    }
  }

  writeStorage("session", ATTRIBUTION_STORAGE_KEY, JSON.stringify(current));
  return current;
}

export function computeScrollDepth(
  scrollY: number,
  innerHeight: number,
  scrollHeight: number,
): number {
  if (!Number.isFinite(scrollHeight) || scrollHeight <= 0) {
    return 0;
  }
  const safeY = Number.isFinite(scrollY) ? scrollY : 0;
  const safeH = Number.isFinite(innerHeight) ? innerHeight : 0;
  return Math.min(
    100,
    Math.max(0, Math.round(((safeY + safeH) / scrollHeight) * 100)),
  );
}

export function updateLiveEngagementSnapshot(
  engagement: TrackEngagementInput,
): void {
  liveEngagementSnapshot = {
    activeTimeMs: engagement.activeTimeMs ?? liveEngagementSnapshot.activeTimeMs,
    maxScrollDepth:
      engagement.maxScrollDepth ?? liveEngagementSnapshot.maxScrollDepth,
    sectionsViewed:
      engagement.sectionsViewed ?? liveEngagementSnapshot.sectionsViewed,
  };
}

export function getLiveEngagementSnapshot(): TrackEngagementInput {
  return {
    activeTimeMs: liveEngagementSnapshot.activeTimeMs,
    maxScrollDepth: liveEngagementSnapshot.maxScrollDepth,
    sectionsViewed: [...(liveEngagementSnapshot.sectionsViewed ?? [])],
  };
}

export function getClientDeviceMetadata(): TrackDeviceInput {
  const ua =
    typeof navigator !== "undefined" ? (navigator.userAgent ?? "") : "";
  const parsed = parseUserAgent(ua);
  const screenResolution =
    typeof window !== "undefined" && window.screen
      ? `${window.screen.width}x${window.screen.height}`
      : undefined;

  return {
    deviceType: parsed.deviceType,
    os: parsed.os,
    browser: parsed.browser,
    inAppBrowser: parsed.inAppBrowser,
    screenResolution,
  };
}

function normalizeUrlForCompare(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    const normalizedPath = parsed.pathname.replace(/\/+$/, "") || "/";
    return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${normalizedPath}${parsed.search}`;
  } catch {
    return trimmed.replace(/\/+$/, "").toLowerCase();
  }
}

function inferEventNameFromLabel(label: string, href?: string | null): string {
  const lower = label.toLowerCase();
  if (lower.includes("email copy")) return "email_copy";
  if (lower.includes("email send") || href?.toLowerCase().startsWith("mailto:")) {
    return "email_compose";
  }
  if (lower.includes("pdf print")) return "resume_print";
  if (lower.includes("resume")) return "resume_open";
  if (lower.includes("github")) return "github_click";
  if (lower.includes("linkedin post")) return "event_verify";
  if (lower.includes("linkedin")) return "linkedin_click";
  if (lower.includes("certificate")) return "cert_verify";
  return "outbound_click";
}

function cleanLabelText(raw: string | null | undefined, max = 120): string {
  if (!raw) return "";
  return raw.replace(/\s+/g, " ").trim().slice(0, max);
}

export function classifyClickTarget(
  input: ClickClassificationInput,
): TrackClickInput | null {
  const trackLabel = cleanLabelText(input.trackLabel);
  const trackEvent = cleanLabelText(input.trackEvent, 64);
  const rawHref = cleanLabelText(input.href, 512);
  const section = cleanLabelText(input.section, 64) || undefined;
  const fallbackText =
    cleanLabelText(input.ariaLabel) || cleanLabelText(input.text);

  // 1. Explicit data-track-label / data-track-event always wins
  if (trackLabel || trackEvent) {
    const resolvedLabel = trackLabel || fallbackText || "Tracked Action";
    return {
      eventName: trackEvent || inferEventNameFromLabel(resolvedLabel, rawHref),
      targetLabel: resolvedLabel,
      targetUrl: rawHref || undefined,
      section,
    };
  }

  if (!rawHref) {
    return null;
  }

  const lowerHref = rawHref.toLowerCase();

  // mailto: before external URL parsing
  if (lowerHref.startsWith("mailto:")) {
    return {
      eventName: "email_compose",
      targetLabel: "Email Send",
      targetUrl: rawHref,
      section,
    };
  }

  const normalizedHref = normalizeUrlForCompare(rawHref);

  // 2. Exact project URLs & cert/event proof URLs BEFORE generic GitHub/LinkedIn profile URLs
  for (const proj of FEATURED_PROJECTS) {
    const label = FEATURED_LABEL_MAP[proj.id] ?? proj.shortTitle;
    if (normalizeUrlForCompare(proj.liveUrl) === normalizedHref) {
      return {
        eventName: "project_live_click",
        targetLabel: label,
        targetUrl: proj.liveUrl,
        section,
        metadata: { projectId: proj.id },
      };
    }
    if (proj.repoUrl && normalizeUrlForCompare(proj.repoUrl) === normalizedHref) {
      return {
        eventName: "project_repo_click",
        targetLabel: label,
        targetUrl: proj.repoUrl,
        section,
        metadata: { projectId: proj.id },
      };
    }
  }

  for (const cert of CERTIFICATIONS) {
    if (normalizeUrlForCompare(cert.proofUrl) === normalizedHref) {
      return {
        eventName: "cert_verify",
        targetLabel: "Verify Certificate",
        targetUrl: cert.proofUrl,
        section: section ?? "Certs",
        metadata: { certId: cert.id, title: cert.title },
      };
    }
  }

  for (const ev of HACKATHONS_EVENTS) {
    if (normalizeUrlForCompare(ev.postUrl) === normalizedHref) {
      return {
        eventName: "event_verify",
        targetLabel: "Verify LinkedIn Post",
        targetUrl: ev.postUrl,
        section: section ?? "Certs",
        metadata: { eventId: ev.id, title: ev.title },
      };
    }
  }

  for (const repo of ENGINEERING_REPOS) {
    if (normalizeUrlForCompare(repo.repoUrl) === normalizedHref) {
      return {
        eventName: "project_repo_click",
        targetLabel: repo.title,
        targetUrl: repo.repoUrl,
        section: section ?? "Projects",
        metadata: { repoId: repo.id },
      };
    }
  }

  // 3. Profile / contact URL match
  if (normalizeUrlForCompare(IDENTITY.github) === normalizedHref) {
    return {
      eventName: "github_click",
      targetLabel: "GitHub",
      targetUrl: IDENTITY.github,
      section,
    };
  }

  if (normalizeUrlForCompare(IDENTITY.linkedin) === normalizedHref) {
    return {
      eventName: "linkedin_click",
      targetLabel: "LinkedIn",
      targetUrl: IDENTITY.linkedin,
      section,
    };
  }

  // 4. Generic outbound HTTP(S) link
  try {
    const parsed = new URL(rawHref);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      if (input.currentOrigin && parsed.origin === input.currentOrigin) {
        return null;
      }
      return {
        eventName: "outbound_click",
        targetLabel: fallbackText || parsed.hostname.replace(/^www\./, ""),
        targetUrl: rawHref,
        section,
      };
    }
  } catch {
    // Non-URL / hash link
  }

  return null;
}

export function resolveSectionFromElement(el: Element | null): string | null {
  if (!el) return null;
  const explicitSection = el
    .closest("[data-track-section]")
    ?.getAttribute("data-track-section");
  if (explicitSection) return explicitSection;
  const sectionEl = el.closest("section[id], footer[id]");
  if (!sectionEl) return null;
  const id = sectionEl.id;
  for (const item of SECTION_DOM_MAP) {
    if (item.domId === id) {
      return item.section;
    }
  }
  if (id === "events") return "Certs";
  if (id === "skills") return "Projects";
  return null;
}

export function extractClickFromDomTarget(
  target: EventTarget | null,
): TrackClickInput | null {
  if (typeof Element === "undefined" || !(target instanceof Element)) {
    return null;
  }

  // Deduplicate elements already instrumented via explicit React handlers
  if (target.closest('[data-track-managed="true"]')) {
    return null;
  }

  const trackedEl = target.closest(
    "[data-track-label], [data-track-event], a[href], button",
  );
  if (!trackedEl) {
    return null;
  }

  if (trackedEl.closest('[data-track-managed="true"]')) {
    return null;
  }

  const anchor =
    trackedEl instanceof HTMLAnchorElement
      ? trackedEl
      : trackedEl.closest<HTMLAnchorElement>("a[href]");

  const href = anchor?.getAttribute("href") ?? undefined;
  const resolvedHref =
    href && !href.startsWith("#") && anchor ? anchor.href || href : href;

  return classifyClickTarget({
    href: resolvedHref,
    text: trackedEl.textContent,
    ariaLabel: trackedEl.getAttribute("aria-label"),
    trackLabel: trackedEl.getAttribute("data-track-label"),
    trackEvent: trackedEl.getAttribute("data-track-event"),
    section:
      trackedEl.getAttribute("data-track-section") ??
      resolveSectionFromElement(trackedEl),
    currentOrigin:
      typeof window !== "undefined" ? window.location.origin : null,
  });
}

export function buildTrackPayload(
  type: TrackPayload["type"],
  extras: {
    engagement?: TrackEngagementInput;
    click?: TrackClickInput;
  } = {},
): TrackPayload {
  const attr = getStoredAttribution();
  const payload: TrackPayload = {
    sessionId: getOrCreateSessionId(),
    visitorId: getOrCreateVisitorId(),
    type,
    landingPath: attr.landingPath,
    referrer: attr.referrer ?? undefined,
    utm: {
      source: attr.utmSource ?? undefined,
      medium: attr.utmMedium ?? undefined,
      campaign: attr.utmCampaign ?? undefined,
      content: attr.utmContent ?? undefined,
      term: attr.utmTerm ?? undefined,
    },
    refTag: attr.refTag ?? undefined,
    device: getClientDeviceMetadata(),
    engagement: extras.engagement ?? getLiveEngagementSnapshot(),
  };

  if (extras.click) {
    payload.click = extras.click;
  }

  return payload;
}

export function sendTrackPayload(
  payload: TrackPayload,
  options: { beacon?: boolean } = {},
): void {
  if (typeof window === "undefined") {
    return;
  }

  const body = JSON.stringify(payload);

  if (
    options.beacon &&
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function"
  ) {
    try {
      const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon("/api/track", blob)) {
        return;
      }
    } catch {
      // Fall back to keepalive fetch below.
    }
  }

  if (typeof fetch === "function") {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      // Tracking failures must never surface to portfolio visitors.
    });
  }
}

export function trackClick(click: TrackClickInput): void {
  const payload = buildTrackPayload("click", { click });
  sendTrackPayload(payload);
}
