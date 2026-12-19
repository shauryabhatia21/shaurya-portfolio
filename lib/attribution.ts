import type { AttributionData } from "./analytics-types";

const MAX_TAG_LENGTH = 128;
const MAX_REFERRER_LENGTH = 512;
const MAX_PATH_LENGTH = 256;

function normalizeTag(value: string | null, maxLength = MAX_TAG_LENGTH): string | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.slice(0, maxLength);
}

export function normalizeReferrerHost(referrer: string | null | undefined): string {
  const cleaned = normalizeTag(referrer ?? null, MAX_REFERRER_LENGTH);
  if (!cleaned) {
    return "direct";
  }
  try {
    const parsed = new URL(cleaned);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    return host || "direct";
  } catch {
    return "direct";
  }
}

export function parseAttribution(
  search: string,
  pathname: string,
  referrer: string,
): AttributionData {
  const query = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(query);

  const rawPath = pathname.trim();
  const landingPath = (rawPath || "/").slice(0, MAX_PATH_LENGTH);
  const normalizedReferrer = normalizeTag(referrer, MAX_REFERRER_LENGTH);

  return {
    landingPath,
    referrer: normalizedReferrer,
    referrerHost: normalizeReferrerHost(normalizedReferrer),
    utmSource: normalizeTag(params.get("utm_source")),
    utmMedium: normalizeTag(params.get("utm_medium")),
    utmCampaign: normalizeTag(params.get("utm_campaign")),
    utmContent: normalizeTag(params.get("utm_content")),
    utmTerm: normalizeTag(params.get("utm_term")),
    refTag: normalizeTag(params.get("ref")),
  };
}
