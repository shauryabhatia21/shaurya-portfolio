import type { DeviceType, InAppBrowser, UserAgentInfo } from "./analytics-types";

function detectInAppBrowser(ua: string): InAppBrowser {
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/LinkedInApp/i.test(ua)) return "LinkedIn";
  if (/WhatsApp/i.test(ua)) return "WhatsApp";
  if (/Telegram/i.test(ua)) return "Telegram";
  if (/FBAN|FBAV/i.test(ua)) return "Facebook";
  if (/Twitter/i.test(ua)) return "X";
  return null;
}

function detectOs(ua: string): string {
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Android/i.test(ua)) return "Android";
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Windows NT|Win64|Win32/i.test(ua)) return "Windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return "macOS";
  if (/Linux|X11/i.test(ua)) return "Linux";
  return "unknown";
}

function detectDeviceType(ua: string, os: string): DeviceType {
  if (/bot|crawler|spider/i.test(ua)) return "bot";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    return "tablet";
  }
  if (/Mobi|Android.*Mobile|iPhone|iPod/i.test(ua)) return "mobile";
  if (os !== "unknown") return "desktop";
  return "unknown";
}

function detectBrowser(ua: string, inAppBrowser: InAppBrowser): string {
  if (inAppBrowser) return `${inAppBrowser} In-App`;
  if (/Edg(?:e|A|iOS)?\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/Firefox|FxiOS/i.test(ua)) return "Firefox";
  if (/Chrome|CriOS/i.test(ua)) return "Chrome";
  if (/Safari/i.test(ua)) return "Safari";
  return "unknown";
}

export function parseUserAgent(ua: string): UserAgentInfo {
  const normalized = typeof ua === "string" ? ua.trim() : "";
  if (!normalized) {
    return {
      deviceType: "unknown",
      os: "unknown",
      browser: "unknown",
      inAppBrowser: null,
    };
  }

  const inAppBrowser = detectInAppBrowser(normalized);
  const os = detectOs(normalized);
  const deviceType = detectDeviceType(normalized, os);
  const browser = detectBrowser(normalized, inAppBrowser);

  return {
    deviceType,
    os,
    browser,
    inAppBrowser,
  };
}
