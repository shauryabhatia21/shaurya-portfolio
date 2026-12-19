import { dispatchAlert, escapeHtml } from "./alerts";
import {
  PORTFOLIO_SECTIONS,
  type AlertChannelStatus,
  type DeviceType,
  type PortfolioSection,
  type RecordPortfolioEventResult,
  type TrackEventType,
} from "./analytics-types";
import { normalizeReferrerHost } from "./attribution";
import { extractGeoFromHeaders } from "./geo";
import {
  createSupabaseRestClient,
  getSupabaseConfig,
  SupabaseRestError,
} from "./supabase-rest";
import { parseUserAgent } from "./user-agent";

const MAX_BODY_BYTES = 32768;
const MAX_ACTIVE_TIME_MS = 86_400_000;
const VALID_TRACK_TYPES = new Set<TrackEventType>([
  "pageview",
  "engagement",
  "click",
]);
const VALID_DEVICE_TYPES = new Set<DeviceType>([
  "mobile",
  "tablet",
  "desktop",
  "bot",
  "unknown",
]);
const VALID_SECTIONS = new Set<string>(PORTFOLIO_SECTIONS);

export interface IngestDeps {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  scheduleAfter?: (fn: () => Promise<void> | void) => void | Promise<void>;
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function cleanStr(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.slice(0, maxLength);
}

function clampInt(value: unknown, min: number, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return min;
  }
  return Math.min(max, Math.max(min, Math.round(num)));
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw.trim(), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readJsonBody(
  request: Request,
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; response: Response }
> {
  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: "Unable to read request body" }, 400),
    };
  }

  const byteLength = new TextEncoder().encode(rawText).byteLength;
  if (byteLength > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: jsonResponse(
        { ok: false, error: `Payload exceeds ${MAX_BODY_BYTES} byte limit` },
        413,
      ),
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!isPlainObject(parsed)) {
      return {
        ok: false,
        response: jsonResponse({ ok: false, error: "Request body must be a JSON object" }, 400),
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: "Invalid JSON payload" }, 400),
    };
  }
}

function sanitizeSections(raw: unknown): PortfolioSection[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<PortfolioSection>();
  for (const item of raw) {
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (VALID_SECTIONS.has(trimmed)) {
        seen.add(trimmed as PortfolioSection);
      }
    }
  }
  return Array.from(seen);
}

export async function handleTrackRequest(
  request: Request,
  deps: IngestDeps = {},
): Promise<Response> {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return parsedBody.response;
  }
  const body = parsedBody.data;

  const sessionId = cleanStr(body.sessionId, 128);
  if (!sessionId) {
    return jsonResponse({ ok: false, error: "Missing sessionId" }, 400);
  }

  const eventType = typeof body.type === "string" ? body.type.trim() : "";
  if (!VALID_TRACK_TYPES.has(eventType as TrackEventType)) {
    return jsonResponse({ ok: false, error: "Invalid event type" }, 400);
  }

  const visitorId = cleanStr(body.visitorId, 128) ?? sessionId;
  const landingPath = cleanStr(body.landingPath, 256) ?? "/";
  const referrer = cleanStr(body.referrer, 512);
  const referrerHost = normalizeReferrerHost(referrer);

  const utmObj = isPlainObject(body.utm) ? body.utm : {};
  const utmSource = cleanStr(utmObj.source, 128);
  const utmMedium = cleanStr(utmObj.medium, 128);
  const utmCampaign = cleanStr(utmObj.campaign, 128);
  const utmContent = cleanStr(utmObj.content, 128);
  const utmTerm = cleanStr(utmObj.term, 128);
  const refTag = cleanStr(body.refTag, 128);

  const serverUa = parseUserAgent(request.headers.get("user-agent") ?? "");
  const deviceObj = isPlainObject(body.device) ? body.device : {};

  const rawDeviceType = cleanStr(deviceObj.deviceType, 32);
  const deviceType: DeviceType =
    rawDeviceType && VALID_DEVICE_TYPES.has(rawDeviceType as DeviceType)
      ? (rawDeviceType as DeviceType)
      : serverUa.deviceType;

  const os = cleanStr(deviceObj.os, 64) ?? serverUa.os;
  const browser = cleanStr(deviceObj.browser, 64) ?? serverUa.browser;
  const inAppBrowser =
    deviceObj.inAppBrowser !== undefined
      ? cleanStr(deviceObj.inAppBrowser, 64)
      : serverUa.inAppBrowser;
  const screenResolution = cleanStr(deviceObj.screenResolution, 32);

  const engagementObj = isPlainObject(body.engagement) ? body.engagement : {};
  const activeTimeMs = clampInt(engagementObj.activeTimeMs, 0, MAX_ACTIVE_TIME_MS);
  const maxScrollDepth = clampInt(engagementObj.maxScrollDepth, 0, 100);
  const sectionsViewed = sanitizeSections(engagementObj.sectionsViewed);

  const clickObj = isPlainObject(body.click) ? body.click : null;
  let clickEventName: string | null = null;
  let clickTargetLabel: string | null = null;
  let clickTargetUrl: string | null = null;
  let clickSection: string | null = null;
  let clickMetadata: Record<string, unknown> = {};

  if (eventType === "click" || clickObj) {
    clickEventName = cleanStr(clickObj?.eventName, 64);
    clickTargetLabel = cleanStr(clickObj?.targetLabel, 120);
    if (eventType === "click" && (!clickEventName || !clickTargetLabel)) {
      return jsonResponse({ ok: false, error: "Invalid click payload" }, 400);
    }
    if (clickEventName && clickTargetLabel) {
      clickTargetUrl = cleanStr(clickObj?.targetUrl, 512);
      clickSection = cleanStr(clickObj?.section, 64);
      clickMetadata = isPlainObject(clickObj?.metadata) ? clickObj.metadata : {};
    } else {
      clickEventName = null;
      clickTargetLabel = null;
    }
  }

  const geo = extractGeoFromHeaders(request.headers);

  const supabaseConfig = getSupabaseConfig(env);
  if (!supabaseConfig) {
    return jsonResponse(
      { ok: true, stored: false, reason: "storage_unconfigured" },
      202,
    );
  }

  const client = createSupabaseRestClient({
    ...supabaseConfig,
    fetchImpl,
  });

  let sessionRow: RecordPortfolioEventResult | null = null;
  try {
    const rpcResult = await client.rpc<
      RecordPortfolioEventResult[] | RecordPortfolioEventResult | null
    >("record_portfolio_event", {
      p_session_id: sessionId,
      p_visitor_id: visitorId,
      p_landing_path: landingPath,
      p_referrer: referrer,
      p_referrer_host: referrerHost,
      p_utm_source: utmSource,
      p_utm_medium: utmMedium,
      p_utm_campaign: utmCampaign,
      p_utm_content: utmContent,
      p_utm_term: utmTerm,
      p_ref_tag: refTag,
      p_country: geo.country,
      p_region: geo.region,
      p_city: geo.city,
      p_timezone: geo.timezone,
      p_device_type: deviceType,
      p_os: os,
      p_browser: browser,
      p_in_app_browser: inAppBrowser,
      p_screen_resolution: screenResolution,
      p_active_time_ms: activeTimeMs,
      p_max_scroll_depth: maxScrollDepth,
      p_sections_viewed: sectionsViewed,
      p_event_name: clickEventName,
      p_target_label: clickTargetLabel,
      p_target_url: clickTargetUrl,
      p_section: clickSection,
      p_metadata: clickMetadata,
    });

    sessionRow = Array.isArray(rpcResult)
      ? (rpcResult[0] ?? null)
      : rpcResult;
  } catch {
    return jsonResponse(
      { ok: false, error: "Failed to persist tracking event" },
      500,
    );
  }

  const effectiveDeviceType = sessionRow?.device_type ?? deviceType;
  const alreadyAlerted = Boolean(sessionRow?.high_signal_alerted);
  const effectiveRefTag = sessionRow?.ref_tag ?? refTag;
  const effectiveActiveMs = sessionRow?.active_time_ms ?? activeTimeMs;
  const effectiveScrollDepth = sessionRow?.max_scroll_depth ?? maxScrollDepth;

  const alertOnRefVisit =
    (env.ALERT_ON_REF_VISIT ?? "true").trim().toLowerCase() !== "false";
  const minActiveMs = parsePositiveInt(env.ALERT_MIN_ACTIVE_MS, 45_000);
  const minScrollDepth = parsePositiveInt(env.ALERT_MIN_SCROLL_DEPTH, 75);
  const highSignalEvents = (env.ALERT_HIGH_SIGNAL_EVENTS ?? "Resume/CV,PDF Print")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const triggers: string[] = [];
  if (effectiveRefTag && alertOnRefVisit) {
    triggers.push(`ref=${effectiveRefTag}`);
  }
  if (effectiveActiveMs >= minActiveMs && effectiveScrollDepth >= minScrollDepth) {
    triggers.push(
      `engaged ${Math.round(effectiveActiveMs / 1000)}s / ${effectiveScrollDepth}% scroll`,
    );
  }
  if (clickTargetLabel && highSignalEvents.includes(clickTargetLabel)) {
    triggers.push(`clicked ${clickTargetLabel}`);
  }

  let highSignalAlerted = false;
  if (effectiveDeviceType !== "bot" && !alreadyAlerted && triggers.length > 0) {
    try {
      const claimed = await client.patch<Array<{ session_id: string }>>(
        "visitor_sessions",
        `session_id=eq.${encodeURIComponent(sessionId)}&high_signal_alerted=eq.false`,
        { high_signal_alerted: true },
        { returning: true },
      );

      if (Array.isArray(claimed) && claimed.length === 1) {
        highSignalAlerted = true;

        const locationParts = [
          sessionRow?.city ?? geo.city,
          sessionRow?.region ?? geo.region,
          sessionRow?.country ?? geo.country,
        ].filter(Boolean);
        const locationLabel = locationParts.length > 0 ? locationParts.join(", ") : "Unknown";
        const triggerSummary = triggers.join(" | ");

        const sendTask = async () => {
          await dispatchAlert(
            {
              title: `High-Signal Portfolio Visit (${triggerSummary})`,
              lines: [
                `Session: ${sessionId}`,
                `Location: ${locationLabel}`,
                `Device: ${effectiveDeviceType} (${os} / ${browser})`,
                effectiveRefTag ? `Ref Tag: ${effectiveRefTag}` : "",
                utmSource ? `UTM Source: ${utmSource}` : "",
                `Active Time: ${Math.round(effectiveActiveMs / 1000)}s | Scroll: ${effectiveScrollDepth}%`,
              ].filter(Boolean),
              subject: `Portfolio High-Signal Visit: ${triggerSummary}`,
              html: [
                `<h2>High-Signal Portfolio Visit</h2>`,
                `<p><strong>Trigger:</strong> ${escapeHtml(triggerSummary)}</p>`,
                `<p><strong>Location:</strong> ${escapeHtml(locationLabel)}</p>`,
                `<p><strong>Device:</strong> ${escapeHtml(`${effectiveDeviceType} (${os} / ${browser})`)}</p>`,
                effectiveRefTag
                  ? `<p><strong>Ref Tag:</strong> ${escapeHtml(effectiveRefTag)}</p>`
                  : "",
                utmSource
                  ? `<p><strong>UTM Source:</strong> ${escapeHtml(utmSource)}</p>`
                  : "",
                `<p><strong>Engagement:</strong> ${Math.round(effectiveActiveMs / 1000)}s active, ${effectiveScrollDepth}% scroll</p>`,
              ]
                .filter(Boolean)
                .join(""),
            },
            env,
            fetchImpl,
          );
        };

        if (deps.scheduleAfter) {
          await deps.scheduleAfter(sendTask);
        } else {
          await sendTask();
        }
      }
    } catch {
      // Alert claim/dispatch failures must never fail tracking ingestion.
    }
  }

  return jsonResponse(
    { ok: true, stored: true, highSignalAlerted },
    200,
  );
}

function isForeignKeyViolation(err: unknown): boolean {
  if (!(err instanceof SupabaseRestError)) {
    return false;
  }
  if (err.code === "23503") {
    return true;
  }
  const combined = `${err.message} ${err.details ?? ""}`.toLowerCase();
  return combined.includes("23503") || combined.includes("foreign key");
}

export async function handleLeadRequest(
  request: Request,
  deps: IngestDeps = {},
): Promise<Response> {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return parsedBody.response;
  }
  const body = parsedBody.data;

  // Silent honeypot for bots filling hidden website field
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return jsonResponse({ ok: true, ignored: true }, 201);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 1 || name.length > 120) {
    return jsonResponse(
      { ok: false, error: "Name must be between 1 and 120 characters" },
      400,
    );
  }

  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  if (contact.length < 2 || contact.length > 160) {
    return jsonResponse(
      { ok: false, error: "Contact must be between 2 and 160 characters" },
      400,
    );
  }

  const rawCompany = typeof body.company === "string" ? body.company.trim() : "";
  if (rawCompany.length > 120) {
    return jsonResponse(
      { ok: false, error: "Company must be 120 characters or fewer" },
      400,
    );
  }
  const company = rawCompany || null;

  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (note.length < 2 || note.length > 2000) {
    return jsonResponse(
      { ok: false, error: "Note must be between 2 and 2000 characters" },
      400,
    );
  }

  const sessionId = cleanStr(body.sessionId, 128);
  const refTag = cleanStr(body.refTag, 128);
  const utmSource = cleanStr(body.utmSource, 128);
  const utmMedium = cleanStr(body.utmMedium, 128);
  const utmCampaign = cleanStr(body.utmCampaign, 128);

  const geo = extractGeoFromHeaders(request.headers);
  const uaInfo = parseUserAgent(request.headers.get("user-agent") ?? "");

  const supabaseConfig = getSupabaseConfig(env);
  if (!supabaseConfig) {
    return jsonResponse(
      { ok: false, error: "Lead storage is not configured" },
      503,
    );
  }

  const client = createSupabaseRestClient({
    ...supabaseConfig,
    fetchImpl,
  });

  if (sessionId) {
    try {
      await client.upsert(
        "visitor_sessions",
        {
          session_id: sessionId,
          visitor_id: sessionId,
          landing_path: "/",
          referrer_host: "direct",
          ref_tag: refTag,
          utm_source: utmSource,
          utm_medium: utmMedium,
          utm_campaign: utmCampaign,
          country: geo.country,
          region: geo.region,
          city: geo.city,
          timezone: geo.timezone,
          device_type: uaInfo.deviceType,
          os: uaInfo.os,
          browser: uaInfo.browser,
          in_app_browser: uaInfo.inAppBrowser,
        },
        {
          onConflict: "session_id",
          ignoreDuplicates: true,
          returning: false,
        },
      );
    } catch {
      // Proceed; FK 23503 fallback below guarantees lead insertion never fails.
    }
  }

  const baseLeadRecord = {
    name,
    contact,
    company,
    note,
    ref_tag: refTag,
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    country: geo.country,
    region: geo.region,
    city: geo.city,
  };

  let insertedRows: Array<{ id?: string }> | { id?: string } | null = null;
  try {
    insertedRows = await client.insert<Array<{ id?: string }> | { id?: string }>("leads", {
      session_id: sessionId,
      ...baseLeadRecord,
    });
  } catch (err) {
    if (sessionId && isForeignKeyViolation(err)) {
      try {
        insertedRows = await client.insert<Array<{ id?: string }> | { id?: string }>("leads", {
          session_id: null,
          ...baseLeadRecord,
        });
      } catch {
        return jsonResponse(
          { ok: false, error: "Failed to save lead submission" },
          500,
        );
      }
    } else {
      return jsonResponse(
        { ok: false, error: "Failed to save lead submission" },
        500,
      );
    }
  }

  const leadId = Array.isArray(insertedRows)
    ? (insertedRows[0]?.id ?? "unknown")
    : (insertedRows?.id ?? "unknown");

  const locationParts = [geo.city, geo.region, geo.country].filter(Boolean);
  const locationLabel = locationParts.length > 0 ? locationParts.join(", ") : "Unknown";

  const alertOutcome = await dispatchAlert(
    {
      title: `New Portfolio Lead: ${name}`,
      lines: [
        `Contact: ${contact}`,
        company ? `Company: ${company}` : "",
        refTag ? `Ref Tag: ${refTag}` : "",
        utmSource ? `UTM Source: ${utmSource}` : "",
        `Location: ${locationLabel}`,
        `Note: ${note}`,
      ].filter(Boolean),
      subject: `New Portfolio Lead from ${name}`,
      html: [
        `<h2>New Portfolio Lead</h2>`,
        `<p><strong>Name:</strong> ${escapeHtml(name)}</p>`,
        `<p><strong>Contact:</strong> ${escapeHtml(contact)}</p>`,
        company ? `<p><strong>Company:</strong> ${escapeHtml(company)}</p>` : "",
        refTag ? `<p><strong>Ref Tag:</strong> ${escapeHtml(refTag)}</p>` : "",
        utmSource
          ? `<p><strong>UTM Source:</strong> ${escapeHtml(utmSource)}</p>`
          : "",
        `<p><strong>Location:</strong> ${escapeHtml(locationLabel)}</p>`,
        `<p><strong>Note:</strong></p>`,
        `<pre style="white-space:pre-wrap;font-family:inherit;">${escapeHtml(note)}</pre>`,
      ]
        .filter(Boolean)
        .join(""),
    },
    env,
    fetchImpl,
  );

  const alertStatus: {
    telegram: AlertChannelStatus;
    email: AlertChannelStatus;
  } = {
    telegram: alertOutcome.telegram.status,
    email: alertOutcome.email.status,
  };

  if (
    (alertStatus.telegram === "sent" || alertStatus.email === "sent") &&
    leadId !== "unknown"
  ) {
    try {
      await client.patch(
        "leads",
        `id=eq.${encodeURIComponent(leadId)}`,
        { alert_sent: true },
        { returning: false },
      );
    } catch {
      // Best-effort flag update only.
    }
  }

  return jsonResponse(
    {
      ok: true,
      id: leadId,
      alertStatus,
    },
    201,
  );
}
