import type { AlertChannelOutcome, AlertDispatchResult } from "./analytics-types";

export interface AlertMessage {
  title: string;
  lines: string[];
  subject: string;
  html: string;
}

const DEFAULT_FROM_EMAIL = "Portfolio Alerts <onboarding@resend.dev>";
const DEFAULT_OWNER_EMAIL = "shauryabhatia177@gmail.com";
const ALERT_TIMEOUT_MS = 4000;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendTelegramAlert(
  message: AlertMessage,
  env: Record<string, string | undefined>,
  fetchFn: typeof fetch,
): Promise<AlertChannelOutcome> {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    return { status: "skipped", reason: "missing_credentials" };
  }

  try {
    const res = await fetchFn(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: [message.title, ...message.lines].filter(Boolean).join("\n"),
        }),
        signal: AbortSignal.timeout(ALERT_TIMEOUT_MS),
      },
    );

    if (!res.ok) {
      return { status: "failed", reason: `http_${res.status}` };
    }
    return { status: "sent" };
  } catch (err) {
    return {
      status: "failed",
      reason: err instanceof Error ? err.message : "telegram_error",
    };
  }
}

async function sendEmailAlert(
  message: AlertMessage,
  env: Record<string, string | undefined>,
  fetchFn: typeof fetch,
): Promise<AlertChannelOutcome> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { status: "skipped", reason: "missing_credentials" };
  }

  const toEmail = env.OWNER_ALERT_EMAIL?.trim() || DEFAULT_OWNER_EMAIL;
  const fromEmail = env.ALERT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;

  try {
    const res = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: message.subject,
        html: message.html,
      }),
      signal: AbortSignal.timeout(ALERT_TIMEOUT_MS),
    });

    if (!res.ok) {
      return { status: "failed", reason: `http_${res.status}` };
    }
    return { status: "sent" };
  } catch (err) {
    return {
      status: "failed",
      reason: err instanceof Error ? err.message : "email_error",
    };
  }
}

export async function dispatchAlert(
  message: AlertMessage,
  env: Record<string, string | undefined> = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<AlertDispatchResult> {
  const [telegramResult, emailResult] = await Promise.allSettled([
    sendTelegramAlert(message, env, fetchImpl),
    sendEmailAlert(message, env, fetchImpl),
  ]);

  return {
    telegram:
      telegramResult.status === "fulfilled"
        ? telegramResult.value
        : { status: "failed", reason: "unexpected_rejection" },
    email:
      emailResult.status === "fulfilled"
        ? emailResult.value
        : { status: "failed", reason: "unexpected_rejection" },
  };
}
