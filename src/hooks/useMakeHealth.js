import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";

// Derives the publishing health from the most recent publish result (the browser
// can't read Make's active flag directly). Latest 'sent' -> ok (green), latest
// 'error' -> not active / failing (red), none yet -> unknown. Updates live via
// realtime on the posts table.
export function useMakeHealth() {
  const [status, setStatus] = useState("unknown"); // "ok" | "error" | "unknown"

  const check = useCallback(async () => {
    const { data } = await supabase
      .from("posts")
      .select("status, created_at")
      .in("status", ["sent", "error"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setStatus(!data ? "unknown" : data.status === "sent" ? "ok" : "error");
  }, []);

  useEffect(() => {
    check();
    const channel = supabase
      .channel("make-health")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => check())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [check]);

  return status;
}
