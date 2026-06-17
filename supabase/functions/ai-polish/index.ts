// Supabase Edge Function (Deno). Keeps the Anthropic API key server-side —
// it is read from a Supabase secret and never reaches the browser bundle.
// Deploy: supabase functions deploy ai-polish
// Secret: supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
import Anthropic from "npm:@anthropic-ai/sdk@latest";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PLATFORM_LABELS: Record<string, string> = {
  instagram: "Instagram",
  twitter: "X (Twitter)",
  linkedin: "LinkedIn",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { text, platform } = await req.json();

    if (!text || typeof text !== "string") {
      return new Response(JSON.stringify({ error: "missing text" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "ANTHROPIC_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const anthropic = new Anthropic({ apiKey });
    const platformLabel = PLATFORM_LABELS[platform] ?? platform ?? "כלל הרשתות";

    const message = await anthropic.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      system:
        "אתה עורך תוכן לרשתות חברתיות. שכתב את הפוסט שיהיה חד, מקצועי ומותאם לפלטפורמה. החזר רק את הטקסט המשוכתב, בלי הסברים ובלי מירכאות.",
      messages: [{ role: "user", content: `${platformLabel}\n\n${text}` }],
    });

    const block = message.content.find((b) => b.type === "text");
    const polished = block && block.type === "text" ? block.text.trim() : text;

    return new Response(JSON.stringify({ text: polished }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
