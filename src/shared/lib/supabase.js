import { createClient } from '@supabase/supabase-js'
import { isSupabaseConfigured } from './supabase-config'

/**
 * Supabase client, or null while the project is not connected yet.
 * Everything that talks to the backend must handle the null case,
 * because until then the site runs on the local JSON in src/content.
 * Import this only from admin/backend code (it is a large dependency).
 */
export const supabase = isSupabaseConfigured
  ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  : null
