import { env, isWebhookConfigured } from "../config/env.js";

export async function submitToWebhook(payload, { timeoutMs = 15000 } = {}) {
  if (!isWebhookConfigured) {
    throw new Error("כתובת ה-Webhook של Make.com לא הוגדרה (VITE_MAKE_WEBHOOK_URL)");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(env.makeWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Webhook נכשל עם סטטוס ${res.status}`);
    }

    return res;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("הבקשה ל-Webhook נתקעה (timeout)");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
