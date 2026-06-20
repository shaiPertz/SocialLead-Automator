import { useCallback, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { PLATFORMS } from "../lib/platformConfig.js";

// AI Magic Polish: calls the `ai-polish` Edge Function (Mistral) and holds the
// returned rewrite *results* awaiting the user's pick/discard — it never
// overwrites the composer on its own. `polish` takes one or several target
// platforms; each platform gets its own call (and its own tailored variants),
// run in parallel, since the edge function only knows how to polish for a
// single platform at a time. `remaining` is the daily quota left, reported by
// the function after each successful call (one quota unit per platform).
export function useAiPolish(dispatch) {
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [error, setError] = useState(null); // null | { type: "quota" | "generic", message }
  const [results, setResults] = useState(null); // [{ platform, suggestions }] pending pick/discard
  const [remaining, setRemaining] = useState(null); // polishes left today (known after a call)

  const polish = useCallback(async (text, platforms) => {
    const list = Array.isArray(platforms) ? platforms : [platforms];
    if (!text.trim() || list.length === 0) return;
    setStatus("loading");
    setError(null);
    setResults(null);

    const responses = await Promise.all(
      list.map((platform) =>
        supabase.functions.invoke("ai-polish", {
          body: { text, platform, limit: PLATFORMS[platform]?.limit },
        }),
      ),
    );

    let quotaHit = false;
    let lastRemaining = null;
    const collected = [];

    for (let i = 0; i < responses.length; i++) {
      const { data, error: fnError } = responses[i];
      const platform = list[i];

      if (fnError) {
        // Non-2xx (incl. 429 quota) arrives as FunctionsHttpError; the body is
        // on error.context (a Response).
        let type = "generic";
        try {
          const body = await fnError.context?.json?.();
          if (body?.error === "quota_exceeded") type = "quota";
        } catch {
          /* not JSON / already consumed — treat as generic */
        }
        if (type === "quota") quotaHit = true;
        continue;
      }

      if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
        collected.push({ platform, suggestions: data.suggestions });
      }
      if (typeof data?.remaining === "number") lastRemaining = data.remaining;
    }

    if (quotaHit) setRemaining(0);
    else if (lastRemaining != null) setRemaining(lastRemaining);

    if (collected.length === 0) {
      setStatus("error");
      setError({
        type: quotaHit ? "quota" : "generic",
        message:
          quotaHit ? "הגעת למכסת הליטוש היומית. נסה שוב מחר." : "הליטוש נכשל, נסה שוב.",
      });
      return;
    }

    setResults(collected);
    setStatus(quotaHit ? "error" : "idle");
    if (quotaHit) {
      setError({
        type: "quota",
        message: "המכסה היומית הסתיימה באמצע — חלק מהפלטפורמות לא קיבלו הצעות.",
      });
    }
  }, []);

  // Apply the chosen variant to the composer and clear the results.
  const accept = useCallback(
    (text) => {
      if (text != null) dispatch({ type: "SET_CONTENT", text });
      setResults(null);
    },
    [dispatch],
  );

  const discard = useCallback(() => setResults(null), []);

  return { polish, status, error, results, remaining, accept, discard };
}
