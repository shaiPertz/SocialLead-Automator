// Single place that reads Vite env vars. Import from here, never touch
// import.meta.env directly elsewhere — keeps config access auditable.

const required = (key) => {
  const value = import.meta.env[key];
  if (!value || value.startsWith("YOUR_")) {
    // Don't throw — let the app render a friendly message instead of crashing.
    console.warn(`[env] Missing or placeholder value for ${key}`);
  }
  return value ?? "";
};

export const env = {
  supabaseUrl: required("VITE_SUPABASE_URL"),
  supabaseAnonKey: required("VITE_SUPABASE_ANON_KEY"),
  makeWebhookUrl: required("VITE_MAKE_WEBHOOK_URL"),
};

export const isSupabaseConfigured =
  Boolean(env.supabaseUrl) &&
  !env.supabaseUrl.startsWith("YOUR_") &&
  Boolean(env.supabaseAnonKey);

export const isWebhookConfigured =
  Boolean(env.makeWebhookUrl) && !env.makeWebhookUrl.startsWith("YOUR_");
