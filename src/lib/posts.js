// Posts service — the single source of truth for the publish flow.
//
//   * Immediate post  -> Make webhook (publish now via Buffer); ONLY after a 2xx
//     do we write the row as 'sent' and create an in-app notification.
//   * Scheduled post  -> written to the DB as 'scheduled' only. The server-side
//     scheduler (run-scheduled Edge Function) fires it to Make when its time
//     comes. The browser never calls Make for scheduled posts.
//   * Edit/delete apply only to scheduled posts and are pure DB operations
//     (the post isn't in Buffer yet). Sent posts are view-only.
import { supabase } from "./supabaseClient.js";
import { buildPayload } from "./buildPayload.js";
import { submitToWebhook } from "./submitToWebhook.js";
import { PLATFORMS } from "./platformConfig.js";

const isFuture = (scheduledAt) =>
  Boolean(scheduledAt) && new Date(scheduledAt).getTime() > Date.now();

const platformLabels = (platforms) =>
  Object.entries(platforms ?? {})
    .filter(([, on]) => on)
    .map(([key]) => PLATFORMS[key]?.label ?? key)
    .join(", ");

// DB row (snake_case) -> publisher state shape (camelCase).
export const rowToState = (row) => ({
  content: row.content,
  // Prefer the new media_items array; fall back to the legacy single media_url.
  mediaItems: row.media_items ?? (row.media_url ? [{ url: row.media_url, type: "image" }] : []),
  platforms: row.platforms ?? {},
  scheduledAt: row.scheduled_at,
});

const rowFromState = (id, userId, state, status) => ({
  id,
  user_id: userId,
  content: state.content,
  media_items: state.mediaItems,
  media_url: state.mediaItems[0]?.url ?? null, // keep legacy column for back-compat
  platforms: state.platforms,
  scheduled_at: state.scheduledAt,
  status,
});

// Publish now (Make -> DB) or schedule for later (DB only).
// Returns { post, scheduled }.
export async function publishPost(state, user) {
  const id = crypto.randomUUID(); // shared id for DB + Make correlation
  const userId = user?.id;

  if (isFuture(state.scheduledAt)) {
    const { data, error } = await supabase
      .from("posts")
      .insert(rowFromState(id, userId, state, "scheduled"))
      .select()
      .single();
    if (error) throw error;
    return { post: data, scheduled: true };
  }

  // Immediate: wait for Make's real result, then persist with the true status.
  // Success -> 'sent' (+ notification); failure -> 'error' row (so failed posts
  // are visible in History) then rethrow so the UI shows an error toast.
  try {
    await submitToWebhook(
      buildPayload(state, { userId, userEmail: user?.email }, { action: "create", postId: id }),
    );
  } catch (err) {
    await supabase
      .from("posts")
      .insert(rowFromState(id, userId, { ...state, scheduledAt: null }, "error"));
    throw err;
  }

  const { data, error } = await supabase
    .from("posts")
    .insert(rowFromState(id, userId, { ...state, scheduledAt: null }, "sent"))
    .select()
    .single();
  if (error) throw error;

  // In-app notification (best-effort; mirrors the success email Make sends).
  await supabase.from("notifications").insert({
    user_id: userId,
    post_id: id,
    type: "post_sent",
    message: `הפוסט פורסם בהצלחה ל-${platformLabels(state.platforms)}`,
  });

  return { post: data, scheduled: false };
}

export async function listPosts(statuses) {
  let query = supabase.from("posts").select("*").order("created_at", { ascending: false });
  if (statuses?.length) query = query.in("status", statuses);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// Edit a scheduled post — DB only (it hasn't been sent yet). Stays 'scheduled'.
export async function updateScheduledPost(id, state) {
  const { data, error } = await supabase
    .from("posts")
    .update({
      content: state.content,
      media_items: state.mediaItems,
      media_url: state.mediaItems[0]?.url ?? null,
      platforms: state.platforms,
      scheduled_at: state.scheduledAt,
      status: "scheduled",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Delete a scheduled post — DB only (cancels it before it ever reaches Buffer).
export async function deleteScheduledPost(post) {
  const { error } = await supabase.from("posts").delete().eq("id", post.id);
  if (error) throw error;
}
