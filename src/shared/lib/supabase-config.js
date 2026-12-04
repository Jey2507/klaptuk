/**
 * Whether Supabase env vars are set. Kept separate from supabase.js so that
 * checking it does not pull the whole Supabase client into the public bundle.
 */
export const isSupabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
