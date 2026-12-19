import "./register-ts.mjs";

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const { parseAttribution, normalizeReferrerHost } = await import(
  "../lib/attribution.ts"
);
const { extractGeoFromHeaders } = await import("../lib/geo.ts");
const { parseUserAgent } = await import("../lib/user-agent.ts");
const { isValidClarityProjectId, buildClarityInitScript } = await import(
  "../lib/clarity.ts"
);
const { handleTrackRequest, handleLeadRequest } = await import(
  "../lib/tracking-ingest.ts"
);
const {
  computeScrollDepth,
  classifyClickTarget,
  getStoredAttribution,
  captureAndGetAttribution,
} = await import("../lib/client-tracker.ts");
const { FEATURED_PROJECTS, CERTIFICATIONS, HACKATHONS_EVENTS, IDENTITY } =
  await import("../lib/portfolio-data.ts");

const root = process.cwd();

const SUPABASE_ENV = {
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-test-key",
};

test("attribution: parses UTM params, ref tag, referrerHost, empty-to-null, and length caps", () => {
  const longVal = "x".repeat(200);
  const longRef = `https://www.Google.com/search?q=${"a".repeat(600)}`;
  const attr = parseAttribution(
    `?utm_source=linkedin&utm_medium=%20dm%20&utm_campaign=&ref=${longVal}&utm_content=hero&utm_term=step`,
    "  /projects  ",
    longRef,
  );

  assert.equal(attr.landingPath, "/projects");
  assert.equal(attr.utmSource, "linkedin");
  assert.equal(attr.utmMedium, "dm");
  assert.equal(attr.utmCampaign, null);
  assert.equal(attr.utmContent, "hero");
  assert.equal(attr.utmTerm, "step");
  assert.equal(attr.refTag?.length, 128);
  assert.equal(attr.referrer?.length, 512);
  assert.equal(attr.referrerHost, "google.com");

  assert.equal(normalizeReferrerHost(""), "direct");
  assert.equal(normalizeReferrerHost("not-a-valid-url"), "direct");
  assert.equal(normalizeReferrerHost("https://www.instagram.com/p/123"), "instagram.com");
});

test("geo: extracts Vercel/Cloudflare headers, decodes city, and handles malformed % and missing headers", () => {
  const headers = new Headers({
    "x-vercel-ip-country": "IN",
    "x-vercel-ip-country-region": "UP",
    "x-vercel-ip-city": "Greater%20Noida",
    "x-vercel-ip-timezone": "Asia/Kolkata",
  });
  assert.deepEqual(extractGeoFromHeaders(headers), {
    country: "IN",
    region: "UP",
    city: "Greater Noida",
    timezone: "Asia/Kolkata",
  });

  const malformed = new Headers({
    "cf-ipcountry": "BR",
    "x-region": "SP",
    "x-city": "Sao%E0%A4%A",
  });
  assert.deepEqual(extractGeoFromHeaders(malformed), {
    country: "BR",
    region: "SP",
    city: "Sao%E0%A4%A",
    timezone: null,
  });

  assert.deepEqual(extractGeoFromHeaders(new Headers()), {
    country: null,
    region: null,
    city: null,
    timezone: null,
  });
});

test("user-agent: detects Instagram, LinkedIn, WhatsApp in-app browsers and mobile/tablet/desktop/bot", () => {
  const ig = parseUserAgent(
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21E219 Instagram 329.0.0.21.111",
  );
  assert.equal(ig.inAppBrowser, "Instagram");
  assert.equal(ig.deviceType, "mobile");
  assert.equal(ig.os, "iOS");
  assert.equal(ig.browser, "Instagram In-App");

  const li = parseUserAgent(
    "Mozilla/5.0 (Linux; Android 14; Pixel 8 Mobile) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile Safari/537.36 [LinkedInApp]",
  );
  assert.equal(li.inAppBrowser, "LinkedIn");
  assert.equal(li.deviceType, "mobile");
  assert.equal(li.os, "Android");
  assert.equal(li.browser, "LinkedIn In-App");

  const wa = parseUserAgent("WhatsApp/2.24.7.81 A");
  assert.equal(wa.inAppBrowser, "WhatsApp");
  assert.equal(wa.browser, "WhatsApp In-App");

  const tablet = parseUserAgent(
    "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Safari/604.1",
  );
  assert.equal(tablet.deviceType, "tablet");
  assert.equal(tablet.os, "iOS");

  const desktop = parseUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36",
  );
  assert.equal(desktop.deviceType, "desktop");
  assert.equal(desktop.os, "Windows");
  assert.equal(desktop.browser, "Chrome");
  assert.equal(desktop.inAppBrowser, null);

  const bot = parseUserAgent(
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  );
  assert.equal(bot.deviceType, "bot");

  const empty = parseUserAgent("");
  assert.equal(empty.deviceType, "unknown");
  assert.equal(empty.os, "unknown");
  assert.equal(empty.browser, "unknown");
  assert.equal(empty.inAppBrowser, null);
});

test("clarity: validates project IDs and builds init script only for valid IDs", () => {
  assert.equal(isValidClarityProjectId("abc123_X-9"), true);
  assert.equal(isValidClarityProjectId("  q9z8y7  "), true);
  assert.equal(isValidClarityProjectId(""), false);
  assert.equal(isValidClarityProjectId(undefined), false);
  assert.equal(isValidClarityProjectId(null), false);
  assert.equal(isValidClarityProjectId("bad';alert(1)//"), false);
  assert.equal(isValidClarityProjectId("has space"), false);

  const script = buildClarityInitScript(" clarity_42 ");
  assert.ok(script.includes("https://www.clarity.ms/tag/"));
  assert.ok(script.includes('"clarity_42"'));
  assert.equal(buildClarityInitScript(""), "");
  assert.equal(buildClarityInitScript("<script>"), "");
});

test("POST /api/track: rejects >32KB payload, invalid payloads, and handles unconfigured storage", async () => {
  const oversized = new Request("https://shaurya-portfolio10.vercel.app/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: "s1",
      type: "pageview",
      referrer: "x".repeat(33000),
    }),
  });
  const resOversized = await handleTrackRequest(oversized, { env: SUPABASE_ENV });
  assert.equal(resOversized.status, 413);

  const badJson = new Request("https://shaurya-portfolio10.vercel.app/api/track", {
    method: "POST",
    body: "{not-json",
  });
  assert.equal((await handleTrackRequest(badJson, { env: SUPABASE_ENV })).status, 400);

  const missingSession = new Request("https://shaurya-portfolio10.vercel.app/api/track", {
    method: "POST",
    body: JSON.stringify({ type: "pageview" }),
  });
  assert.equal(
    (await handleTrackRequest(missingSession, { env: SUPABASE_ENV })).status,
    400,
  );

  const unconfigured = new Request("https://shaurya-portfolio10.vercel.app/api/track", {
    method: "POST",
    body: JSON.stringify({ sessionId: "s1", type: "pageview" }),
  });
  const resUnconf = await handleTrackRequest(unconfigured, { env: {} });
  assert.equal(resUnconf.status, 202);
  assert.deepEqual(await resUnconf.json(), {
    ok: true,
    stored: false,
    reason: "storage_unconfigured",
  });
});

test("POST /api/track: supports sendBeacon text/plain, server UA fallback, clamping, RPC & atomic alert claim", async () => {
  const calls = [];
  const mockFetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method ?? "GET", body: init.body });
    if (String(url).includes("/rest/v1/rpc/record_portfolio_event")) {
      return new Response(
        JSON.stringify([
          {
            session_id: "sid-123",
            ref_tag: "google-step",
            device_type: "mobile",
            active_time_ms: 52000,
            max_scroll_depth: 100,
            high_signal_alerted: false,
            country: "IN",
            region: "DL",
            city: "New Delhi",
          },
        ]),
        { status: 200 },
      );
    }
    if (String(url).includes("/rest/v1/visitor_sessions")) {
      return new Response(JSON.stringify([{ session_id: "sid-123" }]), { status: 200 });
    }
    if (String(url).includes("api.telegram.org") || String(url).includes("api.resend.com")) {
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  };

  let scheduledCount = 0;
  const req = new Request("https://shaurya-portfolio10.vercel.app/api/track", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=UTF-8",
      "user-agent":
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Instagram 310.0",
      "x-vercel-ip-country": "IN",
      "x-vercel-ip-country-region": "DL",
      "x-vercel-ip-city": "New%20Delhi",
    },
    body: JSON.stringify({
      sessionId: "sid-123",
      visitorId: "vid-456",
      type: "engagement",
      refTag: "google-step",
      engagement: {
        activeTimeMs: 52000.4,
        maxScrollDepth: 145,
        sectionsViewed: ["Hero", "NotASection", "Projects", "Hero"],
      },
      click: {
        eventName: "resume_open",
        targetLabel: "Resume/CV",
        section: "Navbar",
      },
    }),
  });

  const res = await handleTrackRequest(req, {
    env: {
      ...SUPABASE_ENV,
      TELEGRAM_BOT_TOKEN: "tg-token",
      TELEGRAM_CHAT_ID: "tg-chat",
      RESEND_API_KEY: "resend-key",
    },
    fetchImpl: mockFetch,
    scheduleAfter: async (fn) => {
      scheduledCount += 1;
      await fn();
    },
  });

  assert.equal(res.status, 200);
  const json = await res.json();
  assert.deepEqual(json, { ok: true, stored: true, highSignalAlerted: true });
  assert.equal(scheduledCount, 1);

  const rpcCall = calls.find((c) => c.url.includes("/rpc/record_portfolio_event"));
  assert.ok(rpcCall);
  const rpcBody = JSON.parse(String(rpcCall.body));
  assert.equal(rpcBody.p_device_type, "mobile");
  assert.equal(rpcBody.p_in_app_browser, "Instagram");
  assert.equal(rpcBody.p_max_scroll_depth, 100);
  assert.deepEqual(rpcBody.p_sections_viewed, ["Hero", "Projects"]);
  assert.equal(rpcBody.p_city, "New Delhi");

  const patchCall = calls.find((c) => c.url.includes("/rest/v1/visitor_sessions"));
  assert.ok(patchCall);
  assert.equal(patchCall.method, "PATCH");
  assert.ok(patchCall.url.includes("session_id=eq.sid-123&high_signal_alerted=eq.false"));
  assert.ok(calls.some((c) => c.url.includes("api.telegram.org")));
  assert.ok(calls.some((c) => c.url.includes("api.resend.com/emails")));
});

test("POST /api/track: suppresses alerts for bots and when atomic claim returns 0 rows", async () => {
  const botCalls = [];
  const botReq = new Request("https://shaurya-portfolio10.vercel.app/api/track", {
    method: "POST",
    headers: { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" },
    body: JSON.stringify({
      sessionId: "bot-1",
      type: "pageview",
      refTag: "google-step",
    }),
  });
  const botRes = await handleTrackRequest(botReq, {
    env: {
      ...SUPABASE_ENV,
      TELEGRAM_BOT_TOKEN: "tg",
      TELEGRAM_CHAT_ID: "chat",
    },
    fetchImpl: async (url) => {
      botCalls.push(String(url));
      return new Response(
        JSON.stringify([
          {
            session_id: "bot-1",
            ref_tag: "google-step",
            device_type: "bot",
            active_time_ms: 0,
            max_scroll_depth: 0,
            high_signal_alerted: false,
          },
        ]),
        { status: 200 },
      );
    },
  });
  assert.equal(botRes.status, 200);
  assert.deepEqual(await botRes.json(), {
    ok: true,
    stored: true,
    highSignalAlerted: false,
  });
  assert.equal(
    botCalls.some((u) => u.includes("api.telegram.org") || u.includes("visitor_sessions")),
    false,
  );

  // Concurrent claim lost (PATCH returns [])
  const raceCalls = [];
  const raceReq = new Request("https://shaurya-portfolio10.vercel.app/api/track", {
    method: "POST",
    body: JSON.stringify({
      sessionId: "race-1",
      type: "pageview",
      refTag: "ig-dm",
    }),
  });
  const raceRes = await handleTrackRequest(raceReq, {
    env: {
      ...SUPABASE_ENV,
      TELEGRAM_BOT_TOKEN: "tg",
      TELEGRAM_CHAT_ID: "chat",
    },
    fetchImpl: async (url) => {
      raceCalls.push(String(url));
      if (String(url).includes("/rpc/record_portfolio_event")) {
        return new Response(
          JSON.stringify([
            {
              session_id: "race-1",
              ref_tag: "ig-dm",
              device_type: "desktop",
              active_time_ms: 0,
              max_scroll_depth: 0,
              high_signal_alerted: false,
            },
          ]),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify([]), { status: 200 });
    },
  });
  assert.deepEqual(await raceRes.json(), {
    ok: true,
    stored: true,
    highSignalAlerted: false,
  });
  assert.equal(raceCalls.some((u) => u.includes("api.telegram.org")), false);
});

test("POST /api/lead: validates input, honors honeypot, falls back on FK 23503, dispatches resilient alerts, and sets alert_sent", async () => {
  const invalidReq = new Request("https://shaurya-portfolio10.vercel.app/api/lead", {
    method: "POST",
    body: JSON.stringify({ name: "", contact: "a", note: "x" }),
  });
  assert.equal(
    (await handleLeadRequest(invalidReq, { env: SUPABASE_ENV })).status,
    400,
  );

  let honeypotFetched = false;
  const honeypotReq = new Request("https://shaurya-portfolio10.vercel.app/api/lead", {
    method: "POST",
    body: JSON.stringify({
      name: "Bot",
      contact: "bot@spam.test",
      note: "Buy now",
      website: "https://spam.example",
    }),
  });
  const honeypotRes = await handleLeadRequest(honeypotReq, {
    env: SUPABASE_ENV,
    fetchImpl: async () => {
      honeypotFetched = true;
      return new Response("{}", { status: 200 });
    },
  });
  assert.equal(honeypotRes.status, 201);
  assert.deepEqual(await honeypotRes.json(), { ok: true, ignored: true });
  assert.equal(honeypotFetched, false);

  // FK 23503 fallback + Telegram failure + Resend success + alert_sent patch
  const calls = [];
  let leadInsertAttempts = 0;
  const leadReq = new Request("https://shaurya-portfolio10.vercel.app/api/lead", {
    method: "POST",
    headers: {
      "x-vercel-ip-country": "US",
      "x-vercel-ip-city": "Mountain%20View",
    },
    body: JSON.stringify({
      name: "Alex Recruiter",
      contact: "@alex.recruits",
      company: "Google STEP",
      note: "Loved VELORA and your Verilog work. Let us chat!",
      sessionId: "missing-sid",
      refTag: "google-step-alex",
      utmSource: "linkedin",
    }),
  });

  const leadRes = await handleLeadRequest(leadReq, {
    env: {
      ...SUPABASE_ENV,
      TELEGRAM_BOT_TOKEN: "tg-token",
      TELEGRAM_CHAT_ID: "tg-chat",
      RESEND_API_KEY: "resend-key",
    },
    fetchImpl: async (url, init = {}) => {
      const sUrl = String(url);
      calls.push({ url: sUrl, method: init.method ?? "GET", body: init.body });

      if (sUrl.includes("/rest/v1/visitor_sessions")) {
        return new Response("", { status: 201 });
      }
      if (sUrl.includes("/rest/v1/leads") && init.method === "POST") {
        leadInsertAttempts += 1;
        if (leadInsertAttempts === 1) {
          return new Response(
            JSON.stringify({
              code: "23503",
              message: "insert or update on table leads violates foreign key constraint",
            }),
            { status: 409 },
          );
        }
        return new Response(
          JSON.stringify([{ id: "lead-uuid-1" }]),
          { status: 201 },
        );
      }
      if (sUrl.includes("api.telegram.org")) {
        throw new Error("Telegram timeout");
      }
      if (sUrl.includes("api.resend.com/emails")) {
        return new Response(JSON.stringify({ id: "email-1" }), { status: 200 });
      }
      if (sUrl.includes("/rest/v1/leads") && init.method === "PATCH") {
        return new Response("", { status: 204 });
      }
      return new Response("{}", { status: 200 });
    },
  });

  assert.equal(leadRes.status, 201);
  const leadJson = await leadRes.json();
  assert.deepEqual(leadJson, {
    ok: true,
    id: "lead-uuid-1",
    alertStatus: { telegram: "failed", email: "sent" },
  });
  assert.equal(leadInsertAttempts, 2);

  const secondInsert = calls.filter(
    (c) => c.url.includes("/rest/v1/leads") && c.method === "POST",
  )[1];
  assert.equal(JSON.parse(String(secondInsert.body)).session_id, null);

  const emailCall = calls.find((c) => c.url.includes("api.resend.com/emails"));
  assert.ok(emailCall);
  assert.deepEqual(JSON.parse(String(emailCall.body)).to, ["shauryabhatia177@gmail.com"]);

  const alertPatch = calls.find(
    (c) => c.url.includes("/rest/v1/leads") && c.method === "PATCH",
  );
  assert.ok(alertPatch);
  assert.deepEqual(JSON.parse(String(alertPatch.body)), { alert_sent: true });
});

test("client-tracker: computeScrollDepth, classifyClickTarget precedence, and attribution storage", () => {
  assert.equal(computeScrollDepth(0, 800, 0), 0);
  assert.equal(computeScrollDepth(0, 800, 1600), 50);
  assert.equal(computeScrollDepth(2000, 800, 1600), 100);
  assert.equal(computeScrollDepth(-500, 0, 1000), 0);

  // Project repo URL (on github.com) must classify as project_repo_click, NOT generic GitHub profile
  const velora = FEATURED_PROJECTS.find((p) => p.id === "velora");
  assert.ok(velora?.repoUrl);
  const repoClick = classifyClickTarget({
    href: velora.repoUrl,
    section: "Projects",
  });
  assert.equal(repoClick?.eventName, "project_repo_click");
  assert.equal(repoClick?.targetLabel, "VELORA");

  const liveClick = classifyClickTarget({
    href: velora.liveUrl,
    section: "Projects",
  });
  assert.equal(liveClick?.eventName, "project_live_click");
  assert.equal(liveClick?.targetLabel, "VELORA");

  // Proof URLs classify before generic profile URLs
  const certClick = classifyClickTarget({ href: CERTIFICATIONS[0].proofUrl });
  assert.equal(certClick?.eventName, "cert_verify");
  assert.equal(certClick?.targetLabel, "Verify Certificate");

  const eventClick = classifyClickTarget({ href: HACKATHONS_EVENTS[0].postUrl });
  assert.equal(eventClick?.eventName, "event_verify");
  assert.equal(eventClick?.targetLabel, "Verify LinkedIn Post");

  // Profile & mailto URLs
  assert.equal(
    classifyClickTarget({ href: IDENTITY.github })?.targetLabel,
    "GitHub",
  );
  assert.equal(
    classifyClickTarget({ href: IDENTITY.linkedin })?.targetLabel,
    "LinkedIn",
  );
  assert.equal(
    classifyClickTarget({ href: `mailto:${IDENTITY.email}` })?.targetLabel,
    "Email Send",
  );

  // Explicit data-track-label wins over href
  const explicit = classifyClickTarget({
    href: IDENTITY.github,
    trackLabel: "Custom Label",
    trackEvent: "custom_event",
  });
  assert.equal(explicit?.eventName, "custom_event");
  assert.equal(explicit?.targetLabel, "Custom Label");

  // Attribution helper safe in Node without window
  const attr = captureAndGetAttribution();
  assert.equal(attr.landingPath, "/");
  assert.deepEqual(getStoredAttribution(), attr);
});

test("UI wiring: contact-footer.tsx and app/layout.tsx integrate lead capture and tracking cleanly", () => {
  const contactSrc = fs.readFileSync(
    path.join(root, "components/portfolio/contact-footer.tsx"),
    "utf8",
  );
  assert.ok(contactSrc.includes('"/api/lead"'));
  assert.ok(contactSrc.includes('name="website"'));
  assert.ok(contactSrc.includes("Your email or @instagram handle"));
  assert.ok(contactSrc.includes("Company / role (optional)"));
  assert.ok(contactSrc.includes("Compose Email"));
  assert.ok(contactSrc.includes("Copy Formatted Note"));
  assert.ok(contactSrc.includes("mailto:${IDENTITY.email}"));

  const layoutSrc = fs.readFileSync(path.join(root, "app/layout.tsx"), "utf8");
  assert.ok(layoutSrc.includes("<ClarityScript />"));
  assert.ok(layoutSrc.includes("<PortfolioTracker />"));
});
