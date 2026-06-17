// run-scheduled — invoked every minute by pg_cron (via pg_net) with an
// x-cron-secret header. Finds scheduled posts whose time has come, fires each
// to the Make webhook (publish now via Buffer), and ONLY after a 2xx marks the
// post 'sent' + creates an in-app notification. Failures become 'error'.

import { admin } from "../_shared/supabaseAdmin.ts";

const CRON_SECRET = Deno.env.get("CRON_SECRET") ?? "";
const MAKE_WEBHOOK_URL = Deno.env.get("MAKE_WEBHOOK_URL") ?? "";

const PLATFORM_LABELS: Record<string, string> = {
  instagram: "Instagram",
  twitter: "X (Twitter)",
  linkedin: "LinkedIn",
};

function labelsFor(platforms: Record<string, boolean> = {}): string {
  return Object.entries(platforms)
    .filter(([, on]) => on)
    .map(([k]) => PLATFORM_LABELS[k] ?? k)
    .join(", ");
}

function buildEvent(post: any, userEmail: string | null) {
  return {
    action: "create",
    postId: post.id,
    content: post.content,
    media: post.media_url ? { url: post.media_url, type: "image" } : { url: null, type: null },
    platforms: post.platforms ?? {},
    schedule: { scheduledAt: post.scheduled_at, isScheduled: false }, // publish now
    metadata: {
      userId: post.user_id,
      userEmail,
      timestamp: new Date().toISOString(),
      source: "omnichannel-scheduler",
      appVersion: "1.0.0",
    },
  };
}

Deno.serve(async (req) => {
  if (!CRON_SECRET || req.headers.get("x-cron-secret") !== CRON_SECRET) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Atomically claim due posts so overlapping runs don't double-send.
  const { data: due, error } = await admin
    .from("posts")
    .update({ status: "sending", updated_at: new Date().toISOString() })
    .eq("status", "scheduled")
    .lte("scheduled_at", new Date().toISOString())
    .select();
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  const results: Array<{ id: string; status: string; error?: string }> = [];

  for (const post of due ?? []) {
    try {
      const { data: u } = await admin.auth.admin.getUserById(post.user_id);
      const userEmail = u?.user?.email ?? null;

      const res = await fetch(MAKE_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildEvent(post, userEmail)),
      });
      // Trust only the explicit {"ok":true} from Make's Webhook response module;
      // an inactive scenario returns 200 "Accepted" without publishing.
      const text = await res.text();
      let body: any = null;
      try { body = JSON.parse(text); } catch { body = null; }
      if (!res.ok || body?.ok !== true) {
        throw new Error(body?.error || "Make did not confirm publish (scenario inactive or failed)");
      }

      await admin
        .from("posts")
        .update({ status: "sent", updated_at: new Date().toISOString() })
        .eq("id", post.id);

      await admin.from("notifications").insert({
        user_id: post.user_id,
        post_id: post.id,
        type: "post_sent",
        message: `הפוסט המתוזמן פורסם בהצלחה ל-${labelsFor(post.platforms)}`,
      });

      results.push({ id: post.id, status: "sent" });
    } catch (err) {
      await admin
        .from("posts")
        .update({ status: "error", updated_at: new Date().toISOString() })
        .eq("id", post.id);
      results.push({ id: post.id, status: "error", error: String(err instanceof Error ? err.message : err) });
    }
  }

  return new Response(JSON.stringify({ processed: results.length, results }), {
    headers: { "Content-Type": "application/json" },
  });
});
