import { Navigate, Outlet } from 'react-router'
import { isSupabaseConfigured } from '@/shared/lib/supabase-config'

/**
 * Guards /admin routes.
 *
 * Until Supabase is connected there is no real login: the admin is open
 * in dev (so the UI can be built and previewed) and closed in production.
 * TODO(supabase): check the session with supabase.auth.getSession()
 * and the `admins` table, redirect to /admin/login when not allowed.
 */
export function RequireAdmin() {
  const allowed = import.meta.env.DEV && !isSupabaseConfigured
  if (!allowed) return <Navigate to="/admin/login" replace />
  return <Outlet />
}
