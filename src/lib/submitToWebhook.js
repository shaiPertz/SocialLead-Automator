import { env, isWebhookConfigured } from "../config/env.js";

// Posts a payload to the Make.com webhook and waits for its response. The Make
// scenario publishes via Buffer and only responds 2xx on success, so callers
// can gate the DB write on this resolving (Make first, then DB).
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

    // Trust ONLY the explicit success marker from Make's "Webhook response"
    // module ({"ok":true}). A bare 200 is not enough: when the scenario is
    // INACTIVE, Make still returns 200 with body "Accepted" without publishing
    // anything. We must not report success in that case.
    const text = await res.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }

    if (!res.ok || body?.ok !== true) {
      throw new Error(
        body?.error ||
          'הפרסום לא אושר על ידי Make (ייתכן שהתרחיש כבוי או נכשל). ודא שהתרחיש פעיל.',
      );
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
