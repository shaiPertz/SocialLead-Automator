import { createClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "../config/env.js";

// Singleton Supabase client (Auth + Storage). When env is not configured we
// still export a client built on placeholders so imports don't break; calls
// will fail gracefully and the UI surfaces a "not configured" state.
export const supabase = createClient(
  env.supabaseUrl || "http://localhost",
  env.supabaseAnonKey || "public-anon-key",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);

export { isSupabaseConfigured };

// Storage bucket used for post media. Create it (public) in the Supabase
// dashboard, or via: supabase storage create media --public
export const MEDIA_BUCKET = "media";
