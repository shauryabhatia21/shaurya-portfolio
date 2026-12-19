import type { GeoData } from "./analytics-types";

function cleanHeader(value: string | null, maxLength = 128): string | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.slice(0, maxLength);
}

function safeDecodeCity(raw: string | null): string | null {
  const cleaned = cleanHeader(raw);
  if (!cleaned) {
    return null;
  }
  try {
    const decoded = decodeURIComponent(cleaned).trim();
    return decoded ? decoded.slice(0, 128) : null;
  } catch {
    return cleaned;
  }
}

export function extractGeoFromHeaders(headers: Pick<Headers, "get">): GeoData {
  const country = cleanHeader(
    headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry"),
    32,
  );
  const region = cleanHeader(
    headers.get("x-vercel-ip-country-region") ?? headers.get("x-region"),
    64,
  );
  const city = safeDecodeCity(
    headers.get("x-vercel-ip-city") ?? headers.get("x-city"),
  );
  const timezone = cleanHeader(headers.get("x-vercel-ip-timezone"), 64);

  return {
    country,
    region,
    city,
    timezone,
  };
}
