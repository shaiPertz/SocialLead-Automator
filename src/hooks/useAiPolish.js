import { useCallback, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { PLATFORMS } from "../lib/platformConfig.js";

// AI Magic Polish: calls the `ai-polish` Edge Function (Mistral) and holds the
// returned rewrite as a *suggestion* awaiting the user's Accept/Discard — it
// never overwrites the composer on its own. `remaining` is the daily quota
// left, reported by the function after each successful polish.
export function useAiPolish(dispatch) {
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [error, setError] = useState(null); // null | { type: "quota" | "generic", message }
  const [suggestion, setSuggestion] = useState(null); // polished text pending accept/discard
  const [remaining, setRemaining] = useState(null); // polishes left today (known after a call)

  const polish = useCallback(async (text, platform) => {
    if (!text.trim()) return;
    setStatus("loading");
    setError(null);
    setSuggestion(null);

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

    if (!data?.text) {
      setStatus("error");
      setError({ type: "generic", message: "הליטוש נכשל, נסה שוב." });
      return;
    }

    setSuggestion(data.text);
    if (typeof data.remaining === "number") setRemaining(data.remaining);
    setStatus("idle");
  }, []);

  const accept = useCallback(() => {
    if (suggestion != null) dispatch({ type: "SET_CONTENT", text: suggestion });
    setSuggestion(null);
  }, [suggestion, dispatch]);

  const discard = useCallback(() => setSuggestion(null), []);

  return { polish, status, error, suggestion, remaining, accept, discard };
}
