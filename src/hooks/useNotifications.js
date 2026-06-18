import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";

// Loads the user's in-app notifications (RLS-scoped) and exposes the unread
// count + a mark-all-read action. Subscribes to realtime inserts so a scheduled
// post that fires while the app is open shows up without a refresh.
export function useNotifications() {
  const [items, setItems] = useState([]);

  const refresh = useCallback(async () => {
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);
    setItems(data ?? []);
  }, []);

  useEffect(() => {
    refresh();
    const channel = supabase
      .channel("notifications-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        () => refresh(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const unread = items.filter((n) => !n.read).length;

  const markAllRead = useCallback(async () => {
    if (!items.some((n) => !n.read)) return;
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await supabase.from("notifications").update({ read: true }).eq("read", false);
  }, [items]);

  // Permanently delete a single notification (optimistic, then DB).
  const dismiss = useCallback(async (id) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    await supabase.from("notifications").delete().eq("id", id);
  }, []);

  return { items, unread, markAllRead, dismiss, refresh };
}
