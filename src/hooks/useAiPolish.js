import { useCallback, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { PLATFORMS } from "../lib/platformConfig.js";

// AI Magic Polish: calls the `ai-polish` Edge Function (Mistral) and holds the
// returned rewrite *suggestions* awaiting the user's pick/discard — it never
// overwrites the composer on its own. One call returns several variants; the
// user accepts one. `remaining` is the daily quota left, reported by the
// function after each successful polish.
export function useAiPolish(dispatch) {
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [error, setError] = useState(null); // null | { type: "quota" | "generic", message }
  const [suggestions, setSuggestions] = useState(null); // string[] pending pick/discard
  const [remaining, setRemaining] = useState(null); // polishes left today (known after a call)

  const polish = useCallback(async (text, platform) => {
    if (!text.trim()) return;
    setStatus("loading");
    setError(null);
    setSuggestions(null);

    const { data, error: fnError } = await supabase.functions.invoke("ai-polish", {
      body: { text, platform, limit: PLATFORMS[platform]?.limit },
    });

    if (fnError) {
      // Non-2xx (incl. 429 quota) arrives as FunctionsHttpError; the body is on
      // error.context (a Response). Distinguish quota from generic failure.
      let type = "generic";
      try {
        const body = await fnError.context?.json?.();
        if (body?.error === "quota_exceeded") type = "quota";
      } catch {
        /* not JSON / already consumed — treat as generic */
      }
      if (type === "quota") setRemaining(0);
      setStatus("error");
      setError({
        type,
        message:
          type === "quota"
            ? "הגעת למכסת הליטוש היומית. נסה שוב מחר."
            : "הליטוש נכשל, נסה שוב.",
      });
      return;
    }

    if (!Array.isArray(data?.suggestions) || data.suggestions.length === 0) {
      setStatus("error");
      setError({ type: "generic", message: "הליטוש נכשל, נסה שוב." });
      return;
    }

    setSuggestions(data.suggestions);
    if (typeof data.remaining === "number") setRemaining(data.remaining);
    setStatus("idle");
  }, []);

  // Apply the chosen variant to the composer and clear the suggestions.
  const accept = useCallback(
    (text) => {
      if (text != null) dispatch({ type: "SET_CONTENT", text });
      setSuggestions(null);
    },
    [dispatch],
  );

  const discard = useCallback(() => setSuggestions(null), []);

  return { polish, status, error, suggestions, remaining, accept, discard };
}
