import { useCallback, useState } from "react";
import { supabase } from "../lib/supabaseClient.js";
import { PLATFORMS } from "../lib/platformConfig.js";

export function useAiPolish(dispatch) {
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [error, setError] = useState(null);

  const polish = useCallback(
    async (text, platform) => {
      if (!text.trim()) return;
      setStatus("loading");
      setError(null);

      const { data, error: fnError } = await supabase.functions.invoke("ai-polish", {
        body: { text, platform, limit: PLATFORMS[platform]?.limit },
      });

      if (fnError || !data?.text) {
        setStatus("error");
        setError(fnError?.message ?? "AI Polish נכשל");
        return;
      }

      dispatch({ type: "SET_CONTENT", text: data.text });
      setStatus("idle");
    },
    [dispatch],
  );

  return { polish, status, error };
}
