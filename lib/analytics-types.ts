export type DeviceType = "mobile" | "tablet" | "desktop" | "bot" | "unknown";

export type InAppBrowser =
  | "Instagram"
  | "LinkedIn"
  | "WhatsApp"
  | "Telegram"
  | "Facebook"
  | "X"
  | null;

export const PORTFOLIO_SECTIONS = [
  "Hero",
  "About",
  "Stack",
  "Milestones",
  "Certs",
  "Projects",
  "Contact",
] as const;

export type PortfolioSection = (typeof PORTFOLIO_SECTIONS)[number];

export type TrackEventType = "pageview" | "engagement" | "click";

export interface AttributionData {
  landingPath: string;
  referrer: string | null;
  referrerHost: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  refTag: string | null;
}

export interface GeoData {
  country: string | null;
  region: string | null;
  city: string | null;
  timezone: string | null;
}

export interface UserAgentInfo {
  deviceType: DeviceType;
  os: string;
  browser: string;
  inAppBrowser: InAppBrowser;
}

export interface TrackUtmInput {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
}

export interface TrackDeviceInput {
  deviceType?: string;
  os?: string;
  browser?: string;
  inAppBrowser?: string | null;
  screenResolution?: string;
}

export interface TrackEngagementInput {
  activeTimeMs?: number;
  maxScrollDepth?: number;
  sectionsViewed?: string[];
}

export interface TrackClickInput {
  eventName: string;
  targetLabel: string;
  targetUrl?: string;
  section?: string;
  metadata?: Record<string, unknown>;
}

export interface TrackPayload {
  sessionId: string;
  visitorId?: string;
  type: TrackEventType;
  landingPath?: string;
  referrer?: string;
  utm?: TrackUtmInput;
  refTag?: string;
  device?: TrackDeviceInput;
  engagement?: TrackEngagementInput;
  click?: TrackClickInput;
}

export interface LeadPayload {
  name: string;
  contact: string;
  company?: string;
  note: string;
  website?: string;
  sessionId?: string;
  refTag?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface RecordPortfolioEventResult {
  session_id: string;
  ref_tag: string | null;
  device_type: string;
  active_time_ms: number;
  max_scroll_depth: number;
  high_signal_alerted: boolean;
  country: string | null;
  region: string | null;
  city: string | null;
}

export type AlertChannelStatus = "sent" | "skipped" | "failed";

export interface AlertChannelOutcome {
  status: AlertChannelStatus;
  reason?: string;
}

export interface AlertDispatchResult {
  telegram: AlertChannelOutcome;
  email: AlertChannelOutcome;
}
